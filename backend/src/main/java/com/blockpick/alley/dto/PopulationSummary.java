package com.blockpick.alley.dto;

import com.blockpick.alley.domain.AlleyPopulation;

public record PopulationSummary(
        String quarter,
        int total,
        int weekday,
        int weekend,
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
