package com.blockpick.alley.domain;

import java.util.function.ToIntFunction;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TimeSlot {
    T00_06(0, 6, AlleyPopulation::getTime00To06),
    T06_11(6, 11, AlleyPopulation::getTime06To11),
    T11_14(11, 14, AlleyPopulation::getTime11To14),
    T14_17(14, 17, AlleyPopulation::getTime14To17),
    T17_21(17, 21, AlleyPopulation::getTime17To21),
    T21_24(21, 24, AlleyPopulation::getTime21To24);

    private final int startHour;
    private final int endHour;
    private final ToIntFunction<AlleyPopulation> countOf;

    public int hours() {
        return endHour - startHour;
    }

    public int countIn(AlleyPopulation population) {
        return countOf.applyAsInt(population);
    }

    public double hourlyAverageIn(AlleyPopulation population) {
        return (double) countIn(population) / hours();
    }
}
