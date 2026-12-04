package com.blockpick.safety.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Function;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.blockpick.safety.client.SafetyInfoProperties;
import com.blockpick.safety.domain.MarketInspection;

class InspectionCacheTest {

    private static final SafetyInfoProperties PROPERTIES = new SafetyInfoProperties(
            "key", "https://example.com", 500, Duration.ofHours(24), Duration.ofSeconds(3), Duration.ofSeconds(5));

    private final MovableClock clock = new MovableClock(Instant.parse("2026-12-05T00:00:00Z"));
    private final InspectionCache cache = new InspectionCache(PROPERTIES, clock);
    private final AtomicInteger calls = new AtomicInteger();
    private final Function<String, MarketInspection> loader = code -> {
        calls.incrementAndGet();
        return new MarketInspection(List.of(), null);
    };

    @Test
    @DisplayName("보관 시간 안에는 다시 조회하지 않고, 지나면 다시 조회")
    void reusesUntilExpired() {
        cache.get("MK1", loader);
        clock.advance(Duration.ofHours(23));
        cache.get("MK1", loader);
        assertThat(calls.get()).isEqualTo(1);

        clock.advance(Duration.ofHours(2));
        cache.get("MK1", loader);
        assertThat(calls.get()).isEqualTo(2);
    }

    @Test
    @DisplayName("조회가 실패하면 저장하지 않아 다음 요청 때 다시 시도")
    void doesNotCacheFailure() {
        assertThatThrownBy(() -> cache.get("MK1", code -> {
            throw new IllegalStateException("timeout");
        })).isInstanceOf(IllegalStateException.class);

        cache.get("MK1", loader);
        assertThat(calls.get()).isEqualTo(1);
    }

    private static final class MovableClock extends Clock {

        private Instant now;

        MovableClock(Instant now) {
            this.now = now;
        }

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }
    }
}
