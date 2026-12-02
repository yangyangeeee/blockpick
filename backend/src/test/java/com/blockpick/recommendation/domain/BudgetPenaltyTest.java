package com.blockpick.recommendation.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.offset;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class BudgetPenaltyTest {

    @Test
    @DisplayName("예산 기준의 120%까지는 감점 없음")
    void withinTolerance() {
        assertThat(BudgetPenalty.of(Budget.FROM_10M_TO_30M, 180)).isZero();
    }

    @Test
    @DisplayName("120%를 넘은 만큼 10%p당 5점 감점")
    void proportionalPenalty() {
        // 210 ÷ 150 = 1.4배 → (1.4 - 1.2) × 50 = 10
        assertThat(BudgetPenalty.of(Budget.FROM_10M_TO_30M, 210)).isCloseTo(10.0, offset(1e-9));
    }

    @Test
    @DisplayName("예산 미정이거나 임대료를 모르면 감점 없음")
    void noPenaltyWithoutData() {
        assertThat(BudgetPenalty.of(Budget.UNDECIDED, 500)).isZero();
        assertThat(BudgetPenalty.of(Budget.UNDER_10M, null)).isZero();
    }
}
