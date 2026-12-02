package com.blockpick.rent.client;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "rone")
public record RoneProperties(String apiKey, String baseUrl, boolean importOnStartup, Tables tables) {

    public record Tables(String smallStoreRent, String smallStoreVacancy, String firstFloorVacancy) {
    }

    public boolean hasApiKey() {
        return apiKey != null && !apiKey.isBlank();
    }
}
