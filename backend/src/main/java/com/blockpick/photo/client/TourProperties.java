package com.blockpick.photo.client;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "tour")
public record TourProperties(
        String apiKey,
        String baseUrl,
        int radiusM,
        int fallbackRadiusM,
        boolean importOnStartup,
        Duration connectTimeout,
        Duration readTimeout) {

    public boolean hasApiKey() {
        return apiKey != null && !apiKey.isBlank();
    }
}
