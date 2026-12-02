package com.blockpick.space.dto;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.recommendation.domain.Budget;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import io.swagger.v3.oas.annotations.media.Schema;

public record InquiryDraftRequest(
        @Schema(example = "CAFE") @NotNull BusinessCategory category,
        @Schema(description = "없으면 면적 없이 작성", example = "FROM_10M_TO_30M") Budget budget,
        @Schema(description = "다시 만들기 횟수. 0부터", example = "0") @Min(0) int attempt) {
}
