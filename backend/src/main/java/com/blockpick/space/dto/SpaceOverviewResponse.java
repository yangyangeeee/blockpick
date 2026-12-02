package com.blockpick.space.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record SpaceOverviewResponse(
        @Schema(description = "골목 코드", example = "3110562")
        String alleyId,
        @Schema(description = "화면 표시용 이름")
        String alleyName,
        @Schema(description = "자치구 영문 이름", example = "Mapo-gu")
        String districtNameEn,
        @Schema(description = "부동산 검색 반경(m)", example = "500")
        int radiusMeters,
        RentStatsResponse rentStats,
        @Schema(description = "예산을 주면 얻을 수 있는 면적. 예산이 없거나 UNDECIDED면 null")
        BudgetEstimateResponse budgetEstimate) {
}
