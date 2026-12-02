package com.blockpick.recommendation.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ScoreWeightsTest {

    @Test
    @DisplayName("조건이 없으면 기본 가중치 30·25·25·20")
    void baseWeights() {
        ScoreWeights weights = ScoreWeights.of(List.of(), OperationType.TEMPORARY);

        assertThat(weights.of(Indicator.FOOT_TRAFFIC)).isEqualTo(30);
        assertThat(weights.of(Indicator.COMPETITION)).isEqualTo(25);
        assertThat(weights.of(Indicator.STABILITY)).isEqualTo(25);
        assertThat(weights.of(Indicator.GROWTH)).isEqualTo(20);
        assertThat(weights.total()).isEqualTo(100);
    }

    @Test
    @DisplayName("고른 중요 요소는 기본 가중치에 +30")
    void priorities() {
        ScoreWeights weights = ScoreWeights.of(List.of(Priority.FOOT_TRAFFIC, Priority.RENT),
                OperationType.TEMPORARY);

        assertThat(weights.of(Indicator.FOOT_TRAFFIC)).isEqualTo(60);
        assertThat(weights.of(Indicator.RENT)).isEqualTo(30);
        assertThat(ScoreWeights.of(List.of(Priority.COMPETITION), OperationType.TEMPORARY)
                .of(Indicator.COMPETITION)).isEqualTo(55);
        assertThat(weights.total()).isEqualTo(160);
    }

    @Test
    @DisplayName("젊은 개성은 기본 0, 골랐을 때만 30")
    void youthOnlyWhenPrioritized() {
        assertThat(ScoreWeights.of(List.of(), OperationType.TEMPORARY).of(Indicator.YOUTH)).isZero();

        ScoreWeights weights = ScoreWeights.of(List.of(Priority.YOUTH), OperationType.TEMPORARY);

        assertThat(weights.of(Indicator.YOUTH)).isEqualTo(30);
        assertThat(weights.total()).isEqualTo(130);
    }

    @Test
    @DisplayName("팝업은 안정성 절반, 정식 매장은 1.5배")
    void operationType() {
        assertThat(ScoreWeights.of(List.of(), OperationType.POPUP).of(Indicator.STABILITY)).isEqualTo(12.5);
        assertThat(ScoreWeights.of(List.of(), OperationType.PERMANENT).of(Indicator.STABILITY)).isEqualTo(37.5);
    }

    @Test
    @DisplayName("뜨는 골목 순위는 성장률에 +30")
    void trend() {
        ScoreWeights weights = ScoreWeights.trend();

        assertThat(weights.of(Indicator.GROWTH)).isEqualTo(50);
        assertThat(weights.of(Indicator.FOOT_TRAFFIC)).isEqualTo(30);
        assertThat(weights.total()).isEqualTo(130);
    }
}
