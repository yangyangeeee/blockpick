package com.blockpick.safety.dto;

import java.util.List;

import com.blockpick.safety.domain.MarketInspection;
import com.blockpick.safety.domain.NearbyMarket;

import io.swagger.v3.oas.annotations.media.Schema;

public record SafetyFacilityResponse(
        @Schema(example = "망원시장")
        String name,
        @Schema(example = "전통시장")
        String type,
        @Schema(description = "골목 중심에서 거리(m)", example = "270")
        int distanceM,
        @Schema(description = "국토안전관리원 시설물번호 (출처 표기)", example = "TM2015-0000199")
        String kalisFacilityNo,
        @Schema(description = "행정안전부 시설 key (출처 표기)", example = "MK0000000096")
        String moisFacilityCode,
        @Schema(description = "전기·소방·가스·건축 순 등급. 조회 실패면 빈 배열")
        List<SafetyGradeResponse> grades,
        @Schema(description = "국가안전대진단 결과. 없으면 null")
        SafetyDiagnosisResponse diagnosis,
        @Schema(description = "외부 API 조회 실패 여부")
        boolean error) {

    private static final String MARKET_TYPE = "전통시장";

    public static SafetyFacilityResponse of(NearbyMarket nearby, MarketInspection inspection) {
        return new SafetyFacilityResponse(
                nearby.market().getMarketName(), MARKET_TYPE, nearby.distanceM(),
                nearby.market().getKalisFcltyNo(), nearby.market().getMoisFcltyCd(),
                inspection.grades().stream().map(SafetyGradeResponse::from).toList(),
                SafetyDiagnosisResponse.from(inspection.diagnosis()),
                false);
    }

    public static SafetyFacilityResponse failed(NearbyMarket nearby) {
        return new SafetyFacilityResponse(
                nearby.market().getMarketName(), MARKET_TYPE, nearby.distanceM(),
                nearby.market().getKalisFcltyNo(), nearby.market().getMoisFcltyCd(),
                List.of(), null, true);
    }
}
