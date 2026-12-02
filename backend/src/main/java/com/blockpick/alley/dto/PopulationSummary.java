package com.blockpick.alley.dto;

import com.blockpick.alley.domain.AlleyPopulation;

import io.swagger.v3.oas.annotations.media.Schema;

public record PopulationSummary(
        @Schema(description = "기준 분기 (YYYYQ)", example = "20262")
        String quarter,
        @Schema(description = "분기 총 유동인구", example = "1137324")
        int total,
        @Schema(description = "월~금 합계", example = "782863")
        int weekday,
        @Schema(description = "토+일 합계", example = "354460")
        int weekend,
        @Schema(description = "시간당 평균이 가장 큰 시간대 (동률이면 이른 시간대)", example = "17_21",
                allowableValues = {"00_06", "06_11", "11_14", "14_17", "17_21", "21_24"})
        String peakTimeSlot) {

    public static PopulationSummary from(AlleyPopulation population) {
        return new PopulationSummary(
                population.getQuarter(),
                population.getTotal(),
                population.weekdayTotal(),
                population.weekendTotal(),
                population.peakTimeSlot().getLabel());
    }
}
