package com.blockpick.global.security;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * 비밀번호를 계속 바꿔 넣는 시도를 막음. 10분 안에 같은 이메일로 5번, 같은 IP로 20번 틀리면 남은 시간 동안 막힘.
 * 서버 메모리에 세므로 서버가 한 대일 때만 정확함 (여러 대면 Redis 등으로 옮김).
 */
@Component
public class LoginAttemptLimiter {

    static final Duration WINDOW = Duration.ofMinutes(10);
    static final int MAX_FAILURES_PER_EMAIL = 5;
    static final int MAX_FAILURES_PER_IP = 20;
    private static final String EMAIL_PREFIX = "email:";
    private static final String IP_PREFIX = "ip:";

    private final Clock clock;
    private final Map<String, Failures> failures = new ConcurrentHashMap<>();

    private record Failures(int count, Instant windowStart) {

        boolean isExpired(Instant now) {
            return !now.isBefore(windowStart.plus(WINDOW));
        }
    }

    @Autowired
    public LoginAttemptLimiter() {
        this(Clock.systemUTC());
    }

    LoginAttemptLimiter(Clock clock) {
        this.clock = clock;
    }

    public boolean isBlocked(String email, String ip) {
        return countOf(EMAIL_PREFIX + email) >= MAX_FAILURES_PER_EMAIL
                || countOf(IP_PREFIX + ip) >= MAX_FAILURES_PER_IP;
    }

    public void recordFailure(String email, String ip) {
        increase(EMAIL_PREFIX + email);
        increase(IP_PREFIX + ip);
    }

    // 로그인에 성공하면 그 이메일의 실패 기록만 지움 (IP 기록은 다른 계정 시도 때문에 남김)
    public void recordSuccess(String email) {
        failures.remove(EMAIL_PREFIX + email);
    }

    @Scheduled(fixedDelayString = "PT10M")
    void removeExpired() {
        Instant now = clock.instant();
        failures.values().removeIf(entry -> entry.isExpired(now));
    }

    private int countOf(String key) {
        Failures entry = failures.get(key);
        return entry == null || entry.isExpired(clock.instant()) ? 0 : entry.count();
    }

    private void increase(String key) {
        Instant now = clock.instant();
        failures.merge(key, new Failures(1, now), (current, ignored) -> current.isExpired(now)
                ? new Failures(1, now)
                : new Failures(current.count() + 1, current.windowStart()));
    }
}
