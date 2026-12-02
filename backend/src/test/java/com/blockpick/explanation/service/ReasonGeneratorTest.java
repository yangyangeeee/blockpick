package com.blockpick.explanation.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.blockpick.explanation.domain.ReasonRequest;

class ReasonGeneratorTest {

    @Test
    @DisplayName("조건과 골목별 사실을 alleyId와 함께 사용자 메시지로 만듦")
    void userMessage() {
        ReasonRequest request = new ReasonRequest(
                List.of("업종: 카페·디저트"),
                List.of(new ReasonRequest.ReasonAlley("3110548", 1, "성산1동 · 마포구청역 4번", 78,
                        List.of("가장 가까운 지하철역 마포구청역, 직선거리 290m"))));

        assertThat(ReasonGenerator.toUserMessage(request)).isEqualTo("""
                사용자 조건
                - 업종: 카페·디저트

                추천 골목

                1위 성산1동 · 마포구청역 4번 (alleyId: 3110548, 적합도 78점)
                - 가장 가까운 지하철역 마포구청역, 직선거리 290m""");
    }
}
