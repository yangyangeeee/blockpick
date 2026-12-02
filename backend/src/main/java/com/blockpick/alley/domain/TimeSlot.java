package com.blockpick.alley.domain;

import java.util.function.ToIntFunction;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TimeSlot {
    T00_06("00_06", 6, AlleyPopulation::getTime00To06),
    T06_11("06_11", 5, AlleyPopulation::getTime06To11),
    T11_14("11_14", 3, AlleyPopulation::getTime11To14),
    T14_17("14_17", 3, AlleyPopulation::getTime14To17),
    T17_21("17_21", 4, AlleyPopulation::getTime17To21),
    T21_24("21_24", 3, AlleyPopulation::getTime21To24);

    private final String label;
    private final int hours;
    private final ToIntFunction<AlleyPopulation> countOf;

    public int countIn(AlleyPopulation population) {
        return countOf.applyAsInt(population);
    }

    public double hourlyAverageIn(AlleyPopulation population) {
        return (double) countIn(population) / hours;
    }
}
