package com.blockpick.space.client;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.json.JsonMapper;

class KakaoLocalClientTest {

    private final KakaoLocalClient client = new KakaoLocalClient(
            new KakaoProperties("key", "https://example.com", 500), JsonMapper.builder().build());

    @Test
    @DisplayName("도로명 주소가 없으면 지번 주소, 전화가 비면 null")
    void parsePlaces() {
        String body = """
                {"documents":[
                  {"id":"1","place_name":"연남공인중개사사무소","distance":"120","road_address_name":"서울 마포구 동교로 1",
                   "address_name":"서울 마포구 연남동 1","phone":"02-000-0000","place_url":"http://place.map.kakao.com/1"},
                  {"id":"2","place_name":"동교부동산","distance":"340","road_address_name":"",
                   "address_name":"서울 마포구 동교동 2","phone":"","place_url":"http://place.map.kakao.com/2"}],
                 "meta":{"total_count":2}}
                """;

        var places = client.parse(body);

        assertThat(places).hasSize(2);
        assertThat(places.get(0).distanceMeters()).isEqualTo(120);
        assertThat(places.get(0).address()).isEqualTo("서울 마포구 동교로 1");
        assertThat(places.get(1).address()).isEqualTo("서울 마포구 동교동 2");
        assertThat(places.get(1).phone()).isNull();
    }
}
