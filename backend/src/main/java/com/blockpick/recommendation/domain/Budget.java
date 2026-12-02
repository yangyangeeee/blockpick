package com.blockpick.recommendation.domain;

import lombok.RequiredArgsConstructor;

/** 설문 Q2 초기 예산과, 그 예산으로 감당할 만한 월 임대료(만 원) */
@RequiredArgsConstructor
public enum Budget {
    UNDER_10M(80),
    FROM_10M_TO_30M(150),
    FROM_30M_TO_50M(250),
    OVER_50M(400),
    UNDECIDED(null);

    private final Integer monthlyRentCap;

    public Integer monthlyRentCap() {
        return monthlyRentCap;
    }
}
