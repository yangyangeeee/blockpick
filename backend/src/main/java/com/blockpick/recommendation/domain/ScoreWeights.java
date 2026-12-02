package com.blockpick.recommendation.domain;

import java.util.Collection;
import java.util.EnumMap;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

public record ScoreWeights(Map<Indicator, Double> values) {

    // 어떤 중요 요소를 고르든 같은 만큼 올려서 규칙을 하나로 유지
    static final int PRIORITY_BONUS = 30;

    public static ScoreWeights of(Collection<Priority> priorities, OperationType operationType) {
        Set<Indicator> prioritized = priorities.stream()
                .flatMap(priority -> priority.indicator().stream())
                .collect(Collectors.toSet());
        Map<Indicator, Double> values = new EnumMap<>(Indicator.class);
        for (Indicator indicator : Indicator.values()) {
            double weight = indicator.getBaseWeight() + (prioritized.contains(indicator) ? PRIORITY_BONUS : 0);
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
