package com.blockpick.recommendation.domain;

import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public final class AlleyScorer {

    static final double NEUTRAL_PERCENTILE = 50.0;

    private AlleyScorer() {
    }

    public static List<ScoredAlley> rank(List<AlleyIndicators> allAlleys, String districtCode,
            ScoreWeights weights, Budget budget, int limit) {
        return rankAll(allAlleys, weights, budget).stream()
                .filter(scored -> scored.source().alley().getGuCode().equals(districtCode))
                .limit(limit)
                .toList();
    }

    public static List<ScoredAlley> rankAll(List<AlleyIndicators> allAlleys, ScoreWeights weights, Budget budget) {
        Map<Indicator, Map<String, Double>> percentiles = percentilesByIndicator(allAlleys);
        return allAlleys.stream()
                .map(alley -> score(alley, percentiles, weights, budget))
                .sorted(Comparator.comparingDouble(ScoredAlley::score).reversed()
                        .thenComparing(scored -> scored.source().alleyCode()))
                .toList();
    }

    private static Map<Indicator, Map<String, Double>> percentilesByIndicator(List<AlleyIndicators> allAlleys) {
        Map<Indicator, Map<String, Double>> result = new EnumMap<>(Indicator.class);
        for (Indicator indicator : Indicator.values()) {
            Map<String, Double> values = allAlleys.stream()
                    .filter(alley -> alley.values().containsKey(indicator))
                    .collect(Collectors.toMap(AlleyIndicators::alleyCode, alley -> alley.values().get(indicator)));
            result.put(indicator, PercentileRanker.rank(values, indicator.isHigherIsBetter()));
        }
        return result;
    }

    private static ScoredAlley score(AlleyIndicators alley, Map<Indicator, Map<String, Double>> percentiles,
            ScoreWeights weights, Budget budget) {
        Map<Indicator, IndicatorScore> breakdown = new EnumMap<>(Indicator.class);
        double weightedSum = 0;
        for (Indicator indicator : Indicator.values()) {
            double percentile = percentiles.get(indicator).getOrDefault(alley.alleyCode(), NEUTRAL_PERCENTILE);
            double weight = weights.of(indicator);
            breakdown.put(indicator, new IndicatorScore(alley.values().get(indicator), percentile, weight));
            weightedSum += percentile * weight;
        }
        double penalty = BudgetPenalty.of(budget, alley.facts().monthlyRent(), alley.facts().rentBasis());
        double score = Math.max(0, weightedSum / weights.total() - penalty);
        return new ScoredAlley(alley, score, penalty, breakdown);
    }
}
