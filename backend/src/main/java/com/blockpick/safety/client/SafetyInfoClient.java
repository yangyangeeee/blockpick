package com.blockpick.safety.client;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.blockpick.safety.domain.MarketInspection;

@Component
@EnableConfigurationProperties(SafetyInfoProperties.class)
public class SafetyInfoClient {

    private static final String MARKET_SAFETY_PATH = "/getTrditMrktSafetyInfoSearch_4";

    private final RestClient restClient;
    private final SafetyInfoProperties properties;
    private final SafetyInfoParser parser;

    public SafetyInfoClient(SafetyInfoProperties properties, SafetyInfoParser parser) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(properties.connectTimeout());
        requestFactory.setReadTimeout(properties.readTimeout());
        this.restClient = RestClient.builder()
                .baseUrl(properties.baseUrl())
                .requestFactory(requestFactory)
                .build();
        this.properties = properties;
        this.parser = parser;
    }

    public boolean isAvailable() {
        return properties.hasApiKey();
    }

    public MarketInspection findMarketInspection(String facilityCode) {
        String body = restClient.get()
                .uri(uri -> uri.path(MARKET_SAFETY_PATH)
                        .queryParam("serviceKey", properties.apiKey())
                        .queryParam("resultType", "json")
                        .queryParam("fclts_cd", facilityCode)
                        .build())
                .retrieve()
                .body(String.class);
        return parser.parse(body);
    }
}
