package com.blockpick.safety.client;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "safety-info")
public record SafetyInfoProperties(
        String apiKey,
        String baseUrl,
        int radiusM,
        Duration cacheTtl,
        Duration connectTimeout,
        Duration readTimeout) {

    public boolean hasApiKey() {
        return apiKey != null && !apiKey.isBlank();
    }
}
