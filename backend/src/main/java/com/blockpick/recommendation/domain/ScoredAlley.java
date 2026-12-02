package com.blockpick.recommendation.domain;

import java.util.Map;

public record ScoredAlley(AlleyIndicators source, double score, Map<Indicator, IndicatorScore> breakdown) {
}
