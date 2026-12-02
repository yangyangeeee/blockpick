package com.blockpick.recommendation.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.blockpick.alley.domain.Alley;

class AlleyScorerTest {

    private static final String MAPO = "11440";
    private static final String GANGNAM = "11680";
    private static final ScoreWeights BASE_WEIGHTS = ScoreWeights.of(List.of(), OperationType.TEMPORARY);

    @Test
    @DisplayName("백분위는 서울 전체로 계산하고, 결과는 고른 구의 골목만 점수순으로")
    void rankWithinDistrictUsingSeoulPercentiles() {
        List<AlleyIndicators> all = List.of(
                indicators("A", MAPO, 100, 1, 0.01, 0.1),
                indicators("B", MAPO, 300, 3, 0.03, 0.3),
                indicators("C", GANGNAM, 500, 0.5, 0.005, 0.5));

        List<ScoredAlley> ranked = AlleyScorer.rank(all, MAPO, BASE_WEIGHTS, 3);

        assertThat(ranked).extracting(scored -> scored.source().alleyCode()).containsExactly("A", "B");
        assertThat(ranked.get(1).score()).isEqualTo(25.0);
    }

    @Test
    @DisplayName("원값이 없는 지표는 중간값 50으로 계산")
    void missingIndicatorIsNeutral() {
        Map<Indicator, Double> partial = new EnumMap<>(Indicator.class);
        partial.put(Indicator.FOOT_TRAFFIC, 200.0);
        List<AlleyIndicators> all = List.of(
                indicators("A", MAPO, 100, 1, 0.01, 0.1),
                new AlleyIndicators(alley("B", MAPO), partial, 0, 0));

        ScoredAlley scored = AlleyScorer.rank(all, MAPO, BASE_WEIGHTS, 3).stream()
                .filter(result -> result.source().alleyCode().equals("B"))
                .findFirst().orElseThrow();

        assertThat(scored.breakdown().get(Indicator.GROWTH).percentile())
                .isEqualTo(AlleyScorer.NEUTRAL_PERCENTILE);
        assertThat(scored.breakdown().get(Indicator.GROWTH).value()).isNull();
    }

    @Test
    @DisplayName("점수가 같으면 골목 코드 순, limit만큼만 반환")
    void tieBreakAndLimit() {
        List<AlleyIndicators> all = List.of(
                indicators("B", MAPO, 100, 1, 0.01, 0.1),
                indicators("A", MAPO, 100, 1, 0.01, 0.1),
                indicators("C", MAPO, 100, 1, 0.01, 0.1));

        List<ScoredAlley> ranked = AlleyScorer.rank(all, MAPO, BASE_WEIGHTS, 2);

        assertThat(ranked).extracting(scored -> scored.source().alleyCode()).containsExactly("A", "B");
    }

    private AlleyIndicators indicators(String code, String guCode, double footTraffic, double competition,
            double closeRate, double growth) {
        Map<Indicator, Double> values = new EnumMap<>(Indicator.class);
        values.put(Indicator.FOOT_TRAFFIC, footTraffic);
        values.put(Indicator.COMPETITION, competition);
        values.put(Indicator.STABILITY, closeRate);
        values.put(Indicator.GROWTH, growth);
        return new AlleyIndicators(alley(code, guCode), values, 0, 0);
    }

    private Alley alley(String code, String guCode) {
        return Alley.builder().code(code).guCode(guCode).build();
    }
}
