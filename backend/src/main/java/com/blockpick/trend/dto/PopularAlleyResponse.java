package com.blockpick.trend.dto;

import com.blockpick.trend.domain.RankChange;

import io.swagger.v3.oas.annotations.media.Schema;

public record PopularAlleyResponse(
        @Schema(description = "유동인구 순위", example = "1")
        int rank,
        @Schema(description = "골목 코드", example = "3120218")
        String alleyId,
        @Schema(description = "화면 표시용 이름", example = "서교동 · 홍대입구역(홍대)")
        String name,
        @Schema(description = "자치구", example = "마포구")
        String districtName,
        RankChange change) {
}
