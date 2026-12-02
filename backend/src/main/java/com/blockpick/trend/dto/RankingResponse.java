package com.blockpick.trend.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record RankingResponse(
        @Schema(description = "데이터 기준 분기", example = "2026 Q2")
        String basePeriod,
        @Schema(description = "지역 이름. district가 없으면 서울", example = "마포구")
        String regionName,
        @Schema(description = "지역 안 전체 골목 수", example = "42")
        int totalCount,
        @Schema(description = "상위 골목 (최대 50곳)")
        List<RankedAlleyResponse> alleys) {
}
