package com.blockpick.alley.dto;

import java.time.DayOfWeek;
import java.time.format.TextStyle;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

import com.blockpick.alley.domain.AlleyPopulation;

import io.swagger.v3.oas.annotations.media.Schema;

public record DailyFootTraffic(
        @Schema(description = "요일", example = "MON",
                allowableValues = {"MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"})
        String day,
        @Schema(description = "해당 요일 하루 평균 유동인구", example = "12043")
        int count) {

    public static List<DailyFootTraffic> listFrom(AlleyPopulation population) {
        return Arrays.stream(DayOfWeek.values())
                .map(day -> new DailyFootTraffic(toCode(day), population.dailyAverageOn(day)))
                .toList();
    }

    private static String toCode(DayOfWeek day) {
        return day.getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase(Locale.ENGLISH);
    }
}
