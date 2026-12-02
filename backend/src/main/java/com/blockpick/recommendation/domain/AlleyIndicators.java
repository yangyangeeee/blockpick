package com.blockpick.recommendation.domain;

import java.util.Map;

import com.blockpick.alley.domain.Alley;

public record AlleyIndicators(
        Alley alley,
        Map<Indicator, Double> values,
        AlleyFacts facts) {

    public String alleyCode() {
        return alley.getCode();
    }
}
