package com.blockpick.recommendation.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record ClaimResponse(
        @Schema(description = "내 기록으로 옮긴 추천 수", example = "2")
        int claimedCount) {
}
