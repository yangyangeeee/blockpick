package com.blockpick.recommendation.domain;

import java.util.Map;

public record ScoredAlley(
        AlleyIndicators source,
        double score,
        double budgetPenalty,
        Map<Indicator, IndicatorScore> breakdown) {
}
