package com.blockpick.space.dto;

import com.blockpick.rent.domain.RentBasis;

import io.swagger.v3.oas.annotations.media.Schema;

public record RentStatsResponse(
        @Schema(description = "R-ONE 상권 이름. 매핑이 없으면 서울 평균", example = "홍대/합정")
        String regionName,
        @Schema(description = "REGION(골목이 속한 상권) 또는 SEOUL_AVERAGE", example = "REGION")
        RentBasis basis,
        @Schema(description = "시세 기준 분기", example = "2026 Q3")
        String quarter,
        @Schema(description = "일반 상가 1층 공실률(%)", example = "4.8")
        Double vacancyRate,
        @Schema(description = "직전 분기 대비 공실률 변화(%p). 비교할 분기가 없으면 null")
        Double vacancyRateChange,
        @Schema(description = "소규모 상가 ㎡당 월 임대료(만 원)", example = "3.7")
        Double rentPerSqm,
        @Schema(description = "직전 분기 대비 임대료 변화(%). 비교할 분기가 없으면 null")
        Double rentChangeRate,
        @Schema(description = "골목의 최근 분기 폐업 점포 수 (업종을 주면 그 업종만)", example = "12")
        long recentClosures,
        @Schema(description = "폐업 집계 기간(개월)", example = "3")
        int closurePeriodMonths) {
}
