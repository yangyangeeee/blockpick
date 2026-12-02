package com.blockpick.recommendation.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.offset;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ShrunkRateTest {

    private static final double SEOUL_RATE = 0.04;
    private static final double PRIOR_WEIGHT = 20;

    @Test
    @DisplayName("점포가 적으면 폐업 0건이어도 서울 평균 쪽으로 당겨짐")
    void smallSampleMovesTowardPrior() {
        // (0 + 0.04 × 20) / (5 + 20) = 0.032
        assertThat(ShrunkRate.of(0, 5, SEOUL_RATE, PRIOR_WEIGHT)).isCloseTo(0.032, offset(1e-9));
    }

    @Test
    @DisplayName("점포가 많으면 실제 비율에 가까움")
    void largeSampleStaysNearObserved() {
        // (0 + 0.8) / (400 + 20) ≈ 0.0019
        assertThat(ShrunkRate.of(0, 400, SEOUL_RATE, PRIOR_WEIGHT)).isLessThan(0.002);
    }
}
