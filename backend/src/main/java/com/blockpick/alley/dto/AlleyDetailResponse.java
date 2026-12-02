package com.blockpick.alley.dto;

import java.math.BigDecimal;

import com.blockpick.alley.domain.Alley;

public record AlleyDetailResponse(
        String code,
        String name,
        String displayName,
        String guName,
        String dongName,
        BigDecimal lat,
        BigDecimal lng,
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
