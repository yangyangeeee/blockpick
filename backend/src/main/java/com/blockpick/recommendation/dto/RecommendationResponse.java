package com.blockpick.recommendation.dto;

import java.time.LocalDateTime;
import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record RecommendationResponse(
        @Schema(description = "추천 ID", example = "1")
        String id,
        @Schema(description = "생성 시각")
        LocalDateTime createdAt,
        @Schema(description = "추천 기준 분기", example = "2026 Q2")
        String basePeriod,
        @Schema(description = "요청한 조건")
        RecommendationRequest conditions,
        @Schema(description = "추천 골목 (점수 높은 순, 최대 3곳)")
        List<AlleyRecommendationResponse> alleys) {
}
