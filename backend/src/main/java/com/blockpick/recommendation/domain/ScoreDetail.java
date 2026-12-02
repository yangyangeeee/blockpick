package com.blockpick.recommendation.domain;

import java.util.List;
import java.util.Map;

import com.blockpick.rent.domain.RentBasis;

public record ScoreDetail(
        Map<Indicator, IndicatorScore> indicators,
        List<Priority> excludedPriorities,
        boolean weekendFocused,
        int weekendFootTraffic,
        int competitorCount,
        Integer monthlyRent,
        RentBasis rentBasis,
        String nearestStationName,
        Integer nearestDistanceM,
        double budgetPenalty) {

    public static ScoreDetail of(ScoredAlley scored, List<Priority> excludedPriorities, boolean weekendFocused) {
        AlleyFacts facts = scored.source().facts();
        return new ScoreDetail(scored.breakdown(), excludedPriorities, weekendFocused,
                facts.weekendFootTraffic(), facts.competitorCount(), facts.monthlyRent(), facts.rentBasis(),
                facts.nearestStationName(), facts.nearestDistanceM(), scored.budgetPenalty());
    }
}
