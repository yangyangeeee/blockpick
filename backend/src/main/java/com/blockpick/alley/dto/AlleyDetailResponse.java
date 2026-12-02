package com.blockpick.alley.dto;

import java.math.BigDecimal;

import com.blockpick.alley.domain.Alley;

import io.swagger.v3.oas.annotations.media.Schema;

public record AlleyDetailResponse(
        @Schema(description = "골목 코드", example = "3110562")
        String code,
        @Schema(description = "골목 이름 (원본)", example = "연트럴파크(연남동주민센터)")
        String name,
        @Schema(description = "화면 표시용 이름", example = "연남동 · 연트럴파크(연남동주민센터)")
        String displayName,
        @Schema(description = "자치구 이름", example = "마포구")
        String guName,
        @Schema(description = "행정동 이름", example = "연남동")
        String dongName,
        @Schema(description = "위도", example = "37.563765")
        BigDecimal lat,
        @Schema(description = "경도", example = "126.923339")
        BigDecimal lng,
        @Schema(description = "최신 분기 유동인구. 데이터가 없으면 null")
        PopulationSummary latestPopulation) {

    public static AlleyDetailResponse of(Alley alley, PopulationSummary latestPopulation) {
        return new AlleyDetailResponse(
                alley.getCode(),
                alley.getName(),
                alley.getDisplayName(),
                alley.getGuName(),
                alley.getDongName(),
                alley.getLat(),
                alley.getLng(),
                latestPopulation);
    }
}
