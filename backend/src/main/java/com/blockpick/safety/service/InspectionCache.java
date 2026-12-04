package com.blockpick.safety.service;

import java.time.Clock;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Function;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.blockpick.safety.client.SafetyInfoProperties;
import com.blockpick.safety.domain.MarketInspection;

@Component
public class InspectionCache {

    private final Map<String, CachedInspection> entries = new ConcurrentHashMap<>();
    private final SafetyInfoProperties properties;
    private final Clock clock;

    @Autowired
    public InspectionCache(SafetyInfoProperties properties) {
        this(properties, Clock.systemDefaultZone());
    }

    InspectionCache(SafetyInfoProperties properties, Clock clock) {
        this.properties = properties;
        this.clock = clock;
    }

    public CachedInspection get(String facilityCode, Function<String, MarketInspection> loader) {
        Instant now = clock.instant();
        CachedInspection cached = entries.get(facilityCode);
        if (cached != null && cached.fetchedAt().plus(properties.cacheTtl()).isAfter(now)) {
            return cached;
        }
        CachedInspection fresh = new CachedInspection(loader.apply(facilityCode), now);
        entries.put(facilityCode, fresh);
        return fresh;
    }

    public record CachedInspection(MarketInspection inspection, Instant fetchedAt) {
    }
}
