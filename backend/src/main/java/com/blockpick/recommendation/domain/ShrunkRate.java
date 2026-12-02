package com.blockpick.recommendation.domain;

/**
 * 표본이 적은 비율을 전체 평균 쪽으로 당기는 보정.
 * 점포가 몇 개 없는 골목은 우연히 폐업 0건이 나오기 쉬워서, 가상의 점포를 평균 비율로 더해 계산함.
 */
public final class ShrunkRate {

    private ShrunkRate() {
    }

    public static double of(long events, long trials, double priorRate, double priorWeight) {
        return (events + priorRate * priorWeight) / (trials + priorWeight);
    }
}
