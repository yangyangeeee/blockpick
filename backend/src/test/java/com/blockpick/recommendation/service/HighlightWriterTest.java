package com.blockpick.recommendation.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.blockpick.recommendation.domain.Indicator;
import com.blockpick.recommendation.domain.IndicatorScore;
import com.blockpick.recommendation.domain.ScoreDetail;

class HighlightWriterTest {

    @Test
    @DisplayName("백분위 70 이상인 지표만 높은 순으로 문장화")
    void highlights() {
        ScoreDetail detail = detail(false, Map.of(
                Indicator.FOOT_TRAFFIC, new IndicatorScore(15000.0, 92.4, 30),
                Indicator.COMPETITION, new IndicatorScore(3.0, 75.0, 25),
                Indicator.STABILITY, new IndicatorScore(0.02, 40.0, 25),
                Indicator.GROWTH, new IndicatorScore(0.123, 80.0, 20)));

        assertThat(HighlightWriter.highlights(detail)).containsExactly(
                "유동인구 서울 상위 8%",
                "유동인구 1년 새 12% 증가",
                "같은 업종 경쟁이 적은 편 (서울 상위 25%)");
        assertThat(HighlightWriter.summary(detail)).isEqualTo("유동인구가 서울 상위 8%예요");
    }

    @Test
    @DisplayName("팝업은 주말 유동인구로 표기, 강한 지표가 없으면 기본 요약")
    void weekendAndDefault() {
        ScoreDetail weekend = detail(true, Map.of(Indicator.FOOT_TRAFFIC, new IndicatorScore(9000.0, 99.6, 30)));
        ScoreDetail weak = detail(false, Map.of(Indicator.FOOT_TRAFFIC, new IndicatorScore(100.0, 10.0, 30)));

        assertThat(HighlightWriter.highlights(weekend)).containsExactly("주말 유동인구 서울 상위 1%");
        assertThat(HighlightWriter.highlights(weak)).isEmpty();
        assertThat(HighlightWriter.summary(weak)).isEqualTo(HighlightWriter.DEFAULT_SUMMARY);
    }

    @Test
    @DisplayName("접근성은 가장 가까운 역 이름과 거리로 표기")
    void accessibility() {
        ScoreDetail detail = detail(false, Map.of(Indicator.ACCESSIBILITY, new IndicatorScore(372.0, 88.0, 30)));

        assertThat(HighlightWriter.highlights(detail)).containsExactly("지하철 동묘앞역 372m");
        assertThat(HighlightWriter.summary(detail)).isEqualTo("동묘앞역 372m 거리예요");
    }

    @Test
    @DisplayName("1년 변화율이 100%를 넘으면 데이터 변동으로 보고 문장에서 뺌")
    void unreadableGrowth() {
        ScoreDetail detail = detail(false, Map.of(Indicator.GROWTH, new IndicatorScore(1.32, 99.0, 20)));

        assertThat(HighlightWriter.highlights(detail)).isEmpty();
    }

    private ScoreDetail detail(boolean weekendFocused, Map<Indicator, IndicatorScore> scores) {
        return new ScoreDetail(new EnumMap<>(scores), List.of(), weekendFocused, 0, 0, null, null, "동묘앞", 372, 0);
    }
}
