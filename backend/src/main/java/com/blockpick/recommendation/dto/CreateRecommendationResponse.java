package com.blockpick.recommendation.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record CreateRecommendationResponse(
        @Schema(description = "추천 ID", example = "1")
        String id) {
}
