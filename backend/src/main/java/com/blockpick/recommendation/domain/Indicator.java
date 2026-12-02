package com.blockpick.recommendation.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/** 점수 지표. 기본 가중치 0인 지표는 중요 요소로 골랐을 때만 점수에 들어감 */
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
