package com.blockpick.recommendation.domain;

public final class ShrunkRate {

    private ShrunkRate() {
    }

    public static double of(long events, long trials, double priorRate, double priorWeight) {
        return (events + priorRate * priorWeight) / (trials + priorWeight);
    }
}
