package com.blockpick.recommendation.domain;

import java.util.Collection;
import java.util.EnumMap;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

public record ScoreWeights(Map<Indicator, Double> values) {

    private static final double PRIORITY_MULTIPLIER = 2.0;

    public static ScoreWeights of(Collection<Priority> priorities, OperationType operationType) {
        Set<Indicator> prioritized = priorities.stream()
                .flatMap(priority -> priority.indicator().stream())
                .collect(Collectors.toSet());
        Map<Indicator, Double> values = new EnumMap<>(Indicator.class);
        for (Indicator indicator : Indicator.values()) {
            double weight = indicator.getBaseWeight();
            if (prioritized.contains(indicator)) {
                weight *= PRIORITY_MULTIPLIER;
            }
            if (indicator == Indicator.STABILITY) {
                weight *= operationType.getStabilityMultiplier();
            }
            values.put(indicator, weight);
        }
        return new ScoreWeights(values);
    }

    public double of(Indicator indicator) {
        return values.get(indicator);
    }

    public double total() {
        return values.values().stream().mapToDouble(Double::doubleValue).sum();
    }
}
