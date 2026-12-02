package com.blockpick.trend.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record AlleySearchResponse(
        @Schema(description = "데이터 기준 분기", example = "2026 Q2")
        String basePeriod,
        @Schema(description = "검색된 골목 (최대 20곳)")
        List<SearchAlleyResponse> alleys) {
}
