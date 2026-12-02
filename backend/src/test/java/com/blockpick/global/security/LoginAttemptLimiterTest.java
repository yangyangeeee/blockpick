package com.blockpick.global.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class LoginAttemptLimiterTest {

    private static final String EMAIL = "user@example.com";
    private static final String IP = "10.0.0.1";

    private final MovableClock clock = new MovableClock();
    private final LoginAttemptLimiter limiter = new LoginAttemptLimiter(clock);

    @Test
    @DisplayName("같은 이메일로 5번 틀리면 막히고, 10분이 지나면 풀림")
    void blocksEmailForWindow() {
        failTimes(LoginAttemptLimiter.MAX_FAILURES_PER_EMAIL - 1, EMAIL, IP);
        assertThat(limiter.isBlocked(EMAIL, IP)).isFalse();

        limiter.recordFailure(EMAIL, IP);
        assertThat(limiter.isBlocked(EMAIL, IP)).isTrue();

        clock.advance(LoginAttemptLimiter.WINDOW);
        assertThat(limiter.isBlocked(EMAIL, IP)).isFalse();
    }

    @Test
    @DisplayName("성공하면 그 이메일의 실패 기록은 지움")
    void successResetsEmail() {
        failTimes(LoginAttemptLimiter.MAX_FAILURES_PER_EMAIL - 1, EMAIL, IP);

        limiter.recordSuccess(EMAIL);
        limiter.recordFailure(EMAIL, IP);

        assertThat(limiter.isBlocked(EMAIL, IP)).isFalse();
    }

    @Test
    @DisplayName("이메일을 바꿔 가며 시도해도 같은 IP로 20번 틀리면 막힘")
    void blocksIpAcrossEmails() {
        for (int index = 0; index < LoginAttemptLimiter.MAX_FAILURES_PER_IP; index++) {
            limiter.recordFailure("user" + index + "@example.com", IP);
        }

        assertThat(limiter.isBlocked("new@example.com", IP)).isTrue();
        assertThat(limiter.isBlocked("new@example.com", "10.0.0.2")).isFalse();
    }

    private void failTimes(int times, String email, String ip) {
        for (int index = 0; index < times; index++) {
            limiter.recordFailure(email, ip);
        }
    }

    private static final class MovableClock extends Clock {

        private Instant now = Instant.parse("2026-12-02T00:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }
}
