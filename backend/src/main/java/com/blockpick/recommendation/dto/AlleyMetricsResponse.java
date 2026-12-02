package com.blockpick.recommendation.dto;

import com.blockpick.rent.domain.RentBasis;

import io.swagger.v3.oas.annotations.media.Schema;

public record AlleyMetricsResponse(
        @Schema(description = "주말 하루 평균 유동인구", example = "13633")
        int weekendFootTraffic,
        @Schema(description = "같은 업종 점포 수 (ETC는 전체 점포 수)", example = "85")
        int competitorCount,
        @Schema(description = "예상 월 임대료(만 원, 33㎡ 가정). R-ONE 시세를 아직 받지 않았으면 null", example = "121")
        Integer monthlyRent,
        @Schema(description = "임대료 추정 근거. REGION(골목이 속한 상권 평균) 또는 SEOUL_AVERAGE(서울 평균). 임대료가 없으면 null",
                example = "REGION")
        RentBasis rentBasis) {
}
