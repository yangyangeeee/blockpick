package com.blockpick.photo.client;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.json.JsonMapper;

class TourClientTest {

    private final TourClient client = new TourClient(
            new TourProperties("key", "https://example.com", 500, 1000, false,
                    Duration.ofSeconds(3), Duration.ofSeconds(10)), JsonMapper.builder().build());

    @Test
    @DisplayName("장소 목록을 읽고, 결과가 하나면 객체로 와도 읽음")
    void parseItems() {
        String many = """
                {"response":{"header":{"resultCode":"0000"},"body":{"items":{"item":[
                  {"title":"A","contenttypeid":"12","firstimage":"https://a","firstimage2":"https://a2","cpyrhtDivCd":"Type1","dist":"10.5"},
                  {"title":"B","contenttypeid":"39","firstimage":"","firstimage2":"","cpyrhtDivCd":"Type3","dist":"20"}]}}}}
                """;
        String one = """
                {"response":{"header":{"resultCode":"0000"},"body":{"items":{"item":
                  {"title":"A","contenttypeid":"12","firstimage":"https://a","dist":"10"}}}}}
                """;

        assertThat(client.parse(many)).hasSize(2).first()
                .satisfies(place -> {
                    assertThat(place.title()).isEqualTo("A");
                    assertThat(place.distanceM()).isEqualTo(10.5);
                    assertThat(place.licenseType()).isEqualTo("Type1");
                });
        assertThat(client.parse(one)).hasSize(1);
    }

    @Test
    @DisplayName("결과가 없으면 items가 빈 문자열이라 빈 목록")
    void parseEmpty() {
        String empty = """
                {"response":{"header":{"resultCode":"0000"},"body":{"items":"","totalCount":0}}}
                """;

        assertThat(client.parse(empty)).isEmpty();
    }

    @Test
    @DisplayName("한도 초과 등 XML 응답이나 실패 코드는 예외")
    void failures() {
        assertThatThrownBy(() -> client.parse("<OpenAPI_ServiceResponse>LIMITED</OpenAPI_ServiceResponse>"))
                .isInstanceOf(TourApiException.class);
        assertThatThrownBy(() -> client.parse("{\"response\":{\"header\":{\"resultCode\":\"22\"}}}"))
                .isInstanceOf(TourApiException.class);
    }
}
