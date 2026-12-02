package com.blockpick.recommendation.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record AlleyMetricsResponse(
        @Schema(description = "주말 하루 평균 유동인구", example = "13633")
        int weekendFootTraffic,
        @Schema(description = "같은 업종 점포 수 (ETC는 전체 점포 수)", example = "85")
        int competitorCount,
        @Schema(description = "월 임대료(만 원). 임대료 데이터 연결 전까지 null")
        Integer monthlyRent) {
}
