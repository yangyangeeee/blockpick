package com.blockpick.recommendation.service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;

import com.blockpick.recommendation.domain.Indicator;
import com.blockpick.recommendation.domain.IndicatorScore;
import com.blockpick.recommendation.domain.ScoreDetail;

public final class HighlightWriter {

    static final double HIGHLIGHT_PERCENTILE = 70.0;
    static final String DEFAULT_SUMMARY = "지표가 고르게 서울 평균 수준이에요";
    private static final int MAX_HIGHLIGHTS = 3;
    private static final double FULL_PERCENT = 100.0;

    private HighlightWriter() {
    }

    public static List<String> highlights(ScoreDetail detail) {
        return strongIndicators(detail).stream()
                .map(entry -> highlight(entry.getKey(), entry.getValue(), detail.weekendFocused()))
                .limit(MAX_HIGHLIGHTS)
                .toList();
    }

    public static String summary(ScoreDetail detail) {
        return strongIndicators(detail).stream()
                .findFirst()
                .map(entry -> summary(entry.getKey(), entry.getValue(), detail.weekendFocused()))
                .orElse(DEFAULT_SUMMARY);
    }

    private static List<Map.Entry<Indicator, IndicatorScore>> strongIndicators(ScoreDetail detail) {
        return detail.indicators().entrySet().stream()
                .filter(entry -> entry.getValue().percentile() >= HIGHLIGHT_PERCENTILE)
                .filter(entry -> entry.getKey() != Indicator.GROWTH || growthPercent(entry.getValue()) > 0)
                .sorted(Comparator.comparingDouble(
                        (Map.Entry<Indicator, IndicatorScore> entry) -> entry.getValue().percentile()).reversed())
                .toList();
    }

    private static String highlight(Indicator indicator, IndicatorScore score, boolean weekendFocused) {
        int top = topPercent(score);
        return switch (indicator) {
            case FOOT_TRAFFIC -> (weekendFocused ? "주말 유동인구" : "유동인구") + " 서울 상위 " + top + "%";
            case COMPETITION -> "같은 업종 경쟁이 적은 편 (서울 상위 " + top + "%)";
            case STABILITY -> "폐업률이 낮은 편 (서울 상위 " + top + "%)";
            case GROWTH -> "유동인구 1년 새 " + growthPercent(score) + "% 증가";
            case YOUTH -> "20·30대·개인 매장 비중 서울 상위 " + top + "%";
        };
    }

    private static String summary(Indicator indicator, IndicatorScore score, boolean weekendFocused) {
        return switch (indicator) {
            case FOOT_TRAFFIC -> (weekendFocused ? "주말 유동인구가" : "유동인구가")
                    + " 서울 상위 " + topPercent(score) + "%예요";
            case COMPETITION -> "같은 업종 점포가 적은 편이에요";
            case STABILITY -> "문 닫는 가게가 적은 편이에요";
            case GROWTH -> "1년 새 유동인구가 " + growthPercent(score) + "% 늘었어요";
            case YOUTH -> "20·30대와 개인 매장 비중이 높은 편이에요";
        };
    }

    private static int topPercent(IndicatorScore score) {
        return Math.max(1, (int) Math.ceil(FULL_PERCENT - score.percentile()));
    }

    private static int growthPercent(IndicatorScore score) {
        return score.value() == null ? 0 : (int) Math.round(score.value() * FULL_PERCENT);
    }
}
