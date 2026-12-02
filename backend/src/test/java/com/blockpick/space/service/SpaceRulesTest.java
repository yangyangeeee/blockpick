package com.blockpick.space.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.blockpick.recommendation.domain.Budget;
import com.blockpick.space.dto.BudgetEstimateResponse;

class SpaceRulesTest {

    @Test
    @DisplayName("예산 월세 기준 ÷ ㎡당 임대료로 면적, 3.3058㎡를 1평으로")
    void budgetEstimate() {
        BudgetEstimateResponse estimate = SpaceService.estimate(Budget.FROM_10M_TO_30M, 3.7);

        assertThat(estimate.monthlyBudget()).isEqualTo(150);
        assertThat(estimate.areaSqm()).isEqualTo(41);
        assertThat(estimate.pyeong()).isEqualTo(12);
        assertThat(SpaceService.estimate(Budget.UNDECIDED, 3.7)).isNull();
        assertThat(SpaceService.estimate(null, 3.7)).isNull();
        assertThat(SpaceService.estimate(Budget.OVER_50M, null)).isNull();
    }

    @Test
    @DisplayName("입주 희망은 다음 달부터 두 달, 연말이면 해를 넘김")
    void moveIn() {
        assertThat(InquiryDraftService.moveIn(LocalDate.of(2026, 12, 2))).isEqualTo("1~2월 입주");
        assertThat(InquiryDraftService.moveIn(LocalDate.of(2026, 11, 30))).isEqualTo("12~1월 입주");
        assertThat(InquiryDraftService.moveIn(LocalDate.of(2026, 4, 1))).isEqualTo("5~6월 입주");
    }

    @Test
    @DisplayName("면적 추정이 없으면 '작은 평수'로 문의")
    void describeSpace() {
        assertThat(InquiryDraftService.describeSpace(new BudgetEstimateResponse(150, 41, 12)))
                .isEqualTo("12평(41㎡) 내외, 월세 150만 원 이하");
        assertThat(InquiryDraftService.describeSpace(null)).isEqualTo("작은 평수");
    }
}
