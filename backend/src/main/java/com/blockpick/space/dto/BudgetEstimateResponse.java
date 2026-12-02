package com.blockpick.space.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record BudgetEstimateResponse(
        @Schema(description = "예산별 월세 기준(만 원)", example = "150")
        int monthlyBudget,
        @Schema(description = "그 월세로 얻을 수 있는 면적(㎡)", example = "41")
        int areaSqm,
        @Schema(description = "평", example = "12")
        int pyeong) {
}
