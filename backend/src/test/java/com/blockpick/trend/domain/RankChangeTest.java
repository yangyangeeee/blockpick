package com.blockpick.trend.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.json.JsonMapper;

class RankChangeTest {

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    @Test
    @DisplayName("직전 순위에서 현재 순위를 빼서 오르면 양수, 내리면 음수")
    void steps() {
        assertThat(RankChange.of(5, 2).value()).isEqualTo(3);
        assertThat(RankChange.of(1, 4).value()).isEqualTo(-3);
        assertThat(RankChange.of(3, 3).value()).isEqualTo(0);
    }

    @Test
    @DisplayName("직전 분기에 없던 골목은 NEW, JSON은 숫자 또는 문자열 하나로")
    void newEntryAndJson() {
        assertThat(jsonMapper.writeValueAsString(RankChange.of(null, 1))).isEqualTo("\"NEW\"");
        assertThat(jsonMapper.writeValueAsString(RankChange.of(4, 2))).isEqualTo("2");
    }
}
