package com.blockpick.space.client;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

// 카카오 로컬 API. REST 키는 서버에만 두고 프론트는 이 서버를 거쳐 조회함
@Component
@EnableConfigurationProperties(KakaoProperties.class)
public class KakaoLocalClient {

    private static final String CATEGORY_PATH = "/v2/local/search/category.json";
    private static final String REAL_ESTATE_AGENCY = "AG2";
    private static final String AUTH_PREFIX = "KakaoAK ";
    private static final int PAGE_SIZE = 15;

    private final RestClient restClient;
    private final KakaoProperties properties;
    private final JsonMapper jsonMapper;

    public KakaoLocalClient(KakaoProperties properties, JsonMapper jsonMapper) {
        this.restClient = RestClient.builder().baseUrl(properties.baseUrl()).build();
        this.properties = properties;
        this.jsonMapper = jsonMapper;
    }

    public boolean isAvailable() {
        return properties.hasRestApiKey();
    }

    public int searchRadiusM() {
        return properties.searchRadiusM();
    }

    public List<KakaoPlace> findRealEstateAgencies(BigDecimal lat, BigDecimal lng) {
        String body = restClient.get()
                .uri(uri -> uri.path(CATEGORY_PATH)
                        .queryParam("category_group_code", REAL_ESTATE_AGENCY)
                        .queryParam("x", lng.toPlainString())
                        .queryParam("y", lat.toPlainString())
                        .queryParam("radius", properties.searchRadiusM())
                        .queryParam("sort", "distance")
                        .queryParam("size", PAGE_SIZE)
                        .build())
                .header(HttpHeaders.AUTHORIZATION, AUTH_PREFIX + properties.restApiKey())
                .retrieve()
                .body(String.class);
        return parse(body);
    }

    List<KakaoPlace> parse(String body) {
        List<KakaoPlace> places = new ArrayList<>();
        jsonMapper.readTree(body).path("documents").forEach(document -> places.add(toPlace(document)));
        return places;
    }

    private KakaoPlace toPlace(JsonNode document) {
        String roadAddress = document.path("road_address_name").asString("");
        String phone = document.path("phone").asString("");
        return new KakaoPlace(
                document.path("id").asString(""),
                document.path("place_name").asString(""),
                document.path("distance").asInt(),
                roadAddress.isBlank() ? document.path("address_name").asString("") : roadAddress,
                phone.isBlank() ? null : phone,
                document.path("place_url").asString(""));
    }
}
