package com.blockpick.space.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record RealEstateAgentResponse(
        @Schema(description = "카카오 장소 ID", example = "12345678")
        String id,
        @Schema(description = "중개사무소 이름")
        String name,
        @Schema(description = "골목 중심에서 거리(m)", example = "120")
        int distanceMeters,
        @Schema(description = "도로명 주소 (없으면 지번)")
        String roadName,
        @Schema(description = "전화번호. 없으면 null")
        String phone,
        @Schema(description = "카카오맵 장소 페이지")
        String placeUrl) {
}
