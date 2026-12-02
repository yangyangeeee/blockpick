package com.blockpick.trend.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record TrendingAlleysResponse(
        @Schema(description = "데이터 기준 분기", example = "2026 Q2")
        String basePeriod,
        List<TrendingAlleyResponse> alleys) {
}
