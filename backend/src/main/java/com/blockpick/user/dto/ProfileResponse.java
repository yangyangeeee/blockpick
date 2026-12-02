package com.blockpick.user.dto;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.user.domain.StartupStage;

import io.swagger.v3.oas.annotations.media.Schema;

public record ProfileResponse(
        @Schema(description = "창업 단계", example = "PREPARING")
        StartupStage stage,
        @Schema(description = "관심 업종. 고르지 않았으면 null", example = "CAFE")
        BusinessCategory category,
        @Schema(description = "내 추천 기록 수", example = "3")
        long recommendationCount,
        @Schema(description = "공간 문의 수. 7단계 전까지 0", example = "0")
        long inquiryCount) {
}
