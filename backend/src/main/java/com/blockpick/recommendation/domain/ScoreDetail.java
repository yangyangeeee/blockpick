package com.blockpick.recommendation.domain;

import java.util.List;
import java.util.Map;

public record ScoreDetail(
        Map<Indicator, IndicatorScore> indicators,
        List<Priority> excludedPriorities,
        boolean weekendFocused,
        int weekendFootTraffic,
        int competitorCount) {

    public static ScoreDetail of(ScoredAlley scored, List<Priority> excludedPriorities, boolean weekendFocused) {
        return new ScoreDetail(scored.breakdown(), excludedPriorities, weekendFocused,
                scored.source().weekendFootTraffic(), scored.source().competitorCount());
    }
}
