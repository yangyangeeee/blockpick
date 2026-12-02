package com.blockpick.recommendation.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class PercentileRankerTest {

    @Test
    @DisplayName("가장 작은 값 0, 가장 큰 값 100으로 고르게 나눔")
    void rankHigherIsBetter() {
        Map<String, Double> result = PercentileRanker.rank(Map.of("a", 10.0, "b", 20.0, "c", 30.0), true);

        assertThat(result).containsEntry("a", 0.0).containsEntry("b", 50.0).containsEntry("c", 100.0);
    }

    @Test
    @DisplayName("낮을수록 좋은 지표는 방향을 뒤집음")
    void rankLowerIsBetter() {
        Map<String, Double> result = PercentileRanker.rank(Map.of("a", 10.0, "b", 20.0, "c", 30.0), false);

        assertThat(result).containsEntry("a", 100.0).containsEntry("c", 0.0);
    }

    @Test
    @DisplayName("같은 값은 평균 순위를 받음")
    void ties() {
        Map<String, Double> result = PercentileRanker.rank(
                Map.of("a", 1.0, "b", 5.0, "c", 5.0, "d", 9.0, "e", 9.5), true);

        assertThat(result.get("b")).isEqualTo(result.get("c")).isEqualTo(37.5);
    }

    @Test
    @DisplayName("값이 하나면 100, 없으면 빈 결과")
    void edgeCases() {
        assertThat(PercentileRanker.rank(Map.of("a", 3.0), true)).containsEntry("a", 100.0);
        assertThat(PercentileRanker.rank(Map.of(), true)).isEmpty();
    }
}
