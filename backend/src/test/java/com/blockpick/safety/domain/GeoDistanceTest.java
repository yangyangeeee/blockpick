package com.blockpick.safety.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.math.BigDecimal;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class GeoDistanceTest {

    @Test
    @DisplayName("같은 점은 0m, 위도 0.001도 차이는 약 111m")
    void meters() {
        BigDecimal lat = new BigDecimal("37.5572772");
        BigDecimal lng = new BigDecimal("126.9059470");

        assertThat(GeoDistance.meters(lat, lng, lat, lng)).isZero();
        assertThat(GeoDistance.meters(lat, lng, lat.add(new BigDecimal("0.001")), lng))
                .isCloseTo(111.2, within(0.5));
    }
}
