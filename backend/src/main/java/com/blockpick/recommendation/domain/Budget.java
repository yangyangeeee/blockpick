package com.blockpick.recommendation.domain;

import lombok.RequiredArgsConstructor;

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
