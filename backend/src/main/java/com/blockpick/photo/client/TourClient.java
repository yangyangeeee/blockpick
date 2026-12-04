package com.blockpick.photo.client;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.blockpick.photo.domain.TourPlace;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
public class TourClient {

    private static final String LOCATION_PATH = "/locationBasedList2";
    private static final String SUCCESS_CODE = "0000";
    private static final String IMAGE_FIRST_BY_DISTANCE = "S";
    private static final int PAGE_SIZE = 200;

    private final RestClient restClient;
    private final TourProperties properties;
    private final JsonMapper jsonMapper;

    public TourClient(TourProperties properties, JsonMapper jsonMapper) {
        // 응답이 오지 않으면 배치가 멈춘 채로 남아 다음 실행까지 막힘
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(properties.connectTimeout());
        requestFactory.setReadTimeout(properties.readTimeout());
        this.restClient = RestClient.builder()
                .baseUrl(properties.baseUrl())
                .requestFactory(requestFactory)
                .build();
        this.properties = properties;
        this.jsonMapper = jsonMapper;
    }

    public List<TourPlace> findNearby(BigDecimal lat, BigDecimal lng, int radiusM) {
        String body = restClient.get()
                .uri(uri -> uri.path(LOCATION_PATH)
                        .queryParam("serviceKey", properties.apiKey())
                        .queryParam("MobileOS", "ETC")
                        .queryParam("MobileApp", "BlockPick")
                        .queryParam("_type", "json")
                        .queryParam("mapX", lng.toPlainString())
                        .queryParam("mapY", lat.toPlainString())
                        .queryParam("radius", radiusM)
                        .queryParam("arrange", IMAGE_FIRST_BY_DISTANCE)
                        .queryParam("numOfRows", PAGE_SIZE)
                        .queryParam("pageNo", 1)
                        .build())
                .retrieve()
                .body(String.class);
        return parse(body);
    }

    List<TourPlace> parse(String body) {
        if (body == null || !body.stripLeading().startsWith("{")) {
            throw new TourApiException("TourAPI 응답이 JSON이 아님: " + abbreviate(body));
        }
        JsonNode response = jsonMapper.readTree(body).path("response");
        String code = response.path("header").path("resultCode").asString("");
        if (!SUCCESS_CODE.equals(code)) {
            throw new TourApiException("TourAPI 조회 실패: " + code);
        }
        JsonNode items = response.path("body").path("items").path("item");
        if (items.isObject()) {
            return List.of(toPlace(items));
        }
        List<TourPlace> places = new ArrayList<>();
        items.forEach(item -> places.add(toPlace(item)));
        return places;
    }

    private TourPlace toPlace(JsonNode item) {
        return new TourPlace(
                item.path("title").asString(""),
                item.path("contenttypeid").asString(""),
                item.path("firstimage").asString(""),
                item.path("firstimage2").asString(""),
                item.path("cpyrhtDivCd").asString(""),
                item.path("dist").asDouble());
    }

    private static String abbreviate(String body) {
        if (body == null) {
            return "null";
        }
        return body.length() > 200 ? body.substring(0, 200) : body;
    }
}
