package com.blockpick.safety.dto;

import java.time.LocalDate;
import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "골목 반경 안 전통시장의 공개 안전점검 정보")
public record AlleySafetyResponse(
        @Schema(description = "찾는 반경(m)", example = "500")
        int radiusM,
        @Schema(description = "점검 정보를 조회한 날짜 (캐시 기준)", example = "2026-12-05")
        LocalDate baseDate,
        @Schema(description = "가까운 순 시설 목록. 반경 안에 없으면 빈 배열")
        List<SafetyFacilityResponse> facilities,
        @Schema(description = "공개 데이터로는 아직 골목 단위로 볼 수 없는 정보")
        List<UnavailableInfoResponse> unavailable) {
}
