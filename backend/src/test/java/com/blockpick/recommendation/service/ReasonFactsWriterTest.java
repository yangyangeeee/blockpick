package com.blockpick.recommendation.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.recommendation.domain.Budget;
import com.blockpick.recommendation.domain.Indicator;
import com.blockpick.recommendation.domain.IndicatorScore;
import com.blockpick.recommendation.domain.OperationType;
import com.blockpick.recommendation.domain.Priority;
import com.blockpick.recommendation.domain.ScoreDetail;
import com.blockpick.recommendation.dto.AreaCondition;
import com.blockpick.recommendation.dto.RecommendationRequest;
import com.blockpick.rent.domain.RentBasis;

class ReasonFactsWriterTest {

    @Test
    @DisplayName("조건을 한국어 문장으로, 고른 요소가 없으면 없음")
    void conditions() {
        RecommendationRequest request = new RecommendationRequest(BusinessCategory.CAFE, Budget.UNDER_10M,
                new AreaCondition("11440", "DISTRICT", "마포구", "11440", "마포구", 32),
                OperationType.POPUP, List.of());

        assertThat(ReasonFactsWriter.conditions(request)).containsExactly(
                "업종: 카페·디저트",
                "초기 예산: 1,000만 원 이하",
                "지역: 마포구",
                "운영 형태: 팝업스토어 (1~3개월)",
                "중요하게 고른 요소: 없음");
    }

    @Test
    @DisplayName("지표·임대료·감점을 인용 가능한 사실 문장으로, 고른 요소는 표시")
    void facts() {
        Map<Indicator, IndicatorScore> indicators = new EnumMap<>(Indicator.class);
        indicators.put(Indicator.FOOT_TRAFFIC, new IndicatorScore(12345.0, 92.4, 60));
        indicators.put(Indicator.COMPETITION, new IndicatorScore(3.0, 30.0, 25));
        indicators.put(Indicator.GROWTH, new IndicatorScore(1.5, 99.0, 20));
        indicators.put(Indicator.ACCESSIBILITY, new IndicatorScore(290.0, 80.0, 0));
        ScoreDetail detail = new ScoreDetail(indicators, List.of(), false, 13000, 10,
                104, RentBasis.REGION, "마포구청", 290, 5.0);

        List<String> facts = ReasonFactsWriter.facts(detail, List.of(Priority.FOOT_TRAFFIC));

        assertThat(facts).containsExactly(
                "하루 평균 유동인구 약 1.2만 명, 서울 상위 8% (사용자가 중요하게 고른 요소)",
                "같은 업종 점포 10곳, 유동인구 대비 경쟁이 적은 순으로 서울 하위 30%",
                "가장 가까운 지하철역 마포구청역, 직선거리 290m",
                "예상 월 임대료 약 104만 원 (33㎡ 매장 가정, 한국부동산원 상권 평균으로 추정)",
                "예산 기준보다 예상 임대료가 높아 점수에서 5점 감점됨");
    }

    @Test
    @DisplayName("백분위 50 이상은 상위, 미만은 하위로 표현")
    void rankText() {
        assertThat(ReasonFactsWriter.rankText(99.6)).isEqualTo("상위 1%");
        assertThat(ReasonFactsWriter.rankText(10.0)).isEqualTo("하위 10%");
    }
}
