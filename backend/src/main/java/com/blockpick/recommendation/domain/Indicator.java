package com.blockpick.recommendation.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** 점수 지표. 기본 가중치 0인 지표는 중요 요소로 골랐을 때만 점수에 들어감 */
@Getter
@RequiredArgsConstructor
public enum Indicator {
    FOOT_TRAFFIC(30, 60, true),
    COMPETITION(25, 50, false),
    STABILITY(25, 50, false),
    GROWTH(20, 40, true),
    YOUTH(0, 30, true),
    RENT(0, 30, false),
    ACCESSIBILITY(0, 30, false);

    private final int baseWeight;
    private final int prioritizedWeight;
    private final boolean higherIsBetter;
}
