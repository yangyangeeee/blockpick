package com.blockpick.recommendation.domain;

import java.util.Optional;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public enum Priority {
    FOOT_TRAFFIC(Indicator.FOOT_TRAFFIC),
    RENT(Indicator.RENT),
    COMPETITION(Indicator.COMPETITION),
    YOUTH(Indicator.YOUTH),
    ACCESSIBILITY(Indicator.ACCESSIBILITY);

    private final Indicator indicator;

    public Optional<Indicator> indicator() {
        return Optional.ofNullable(indicator);
    }
}
