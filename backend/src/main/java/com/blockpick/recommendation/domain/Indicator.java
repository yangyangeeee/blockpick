package com.blockpick.recommendation.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum Indicator {
    FOOT_TRAFFIC(30, true),
    COMPETITION(25, false),
    STABILITY(25, false),
    GROWTH(20, true),
    YOUTH(0, true),
    RENT(0, false),
    ACCESSIBILITY(0, false);

    private final int baseWeight;
    private final boolean higherIsBetter;
}
