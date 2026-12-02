package com.blockpick.recommendation.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.recommendation.domain.Budget;
import com.blockpick.recommendation.domain.Indicator;
import com.blockpick.recommendation.domain.IndicatorScore;
import com.blockpick.recommendation.domain.OperationType;
import com.blockpick.recommendation.domain.Priority;
import com.blockpick.recommendation.domain.ScoreDetail;
import com.blockpick.recommendation.dto.RecommendationRequest;
import com.blockpick.rent.domain.RentBasis;

public final class ReasonFactsWriter {

    private static final double FULL_PERCENT = 100.0;
    private static final double MEDIAN_PERCENTILE = 50.0;
    private static final int TEN_THOUSAND = 10_000;
    private static final int MAX_READABLE_GROWTH_PERCENT = 100;
    private static final String PRIORITY_MARK = " (사용자가 중요하게 고른 요소)";

    private ReasonFactsWriter() {
    }

    public static List<String> conditions(RecommendationRequest request) {
        String priorities = request.priorities().isEmpty()
                ? "없음"
                : request.priorities().stream().map(ReasonFactsWriter::label).collect(Collectors.joining(", "));
        return List.of(
                "업종: " + label(request.category()),
                "초기 예산: " + label(request.budget()),
                "지역: " + request.area().name(),
                "운영 형태: " + label(request.operationType()),
                "중요하게 고른 요소: " + priorities);
    }

    public static List<String> facts(ScoreDetail detail, List<Priority> priorities) {
        Set<Indicator> prioritized = priorities.stream()
                .flatMap(priority -> priority.indicator().stream())
                .collect(Collectors.toSet());
        List<String> facts = new ArrayList<>();
        for (Indicator indicator : Indicator.values()) {
            IndicatorScore score = detail.indicators().get(indicator);
            String fact = score == null ? null : indicatorFact(indicator, score, detail);
            if (fact != null) {
                facts.add(prioritized.contains(indicator) ? fact + PRIORITY_MARK : fact);
            }
        }
        rentFact(detail).ifPresent(facts::add);
        if (detail.budgetPenalty() > 0) {
            facts.add("예산 기준보다 예상 임대료가 높아 점수에서 " + Math.round(detail.budgetPenalty()) + "점 감점됨");
        }
        return facts;
    }

    private static String indicatorFact(Indicator indicator, IndicatorScore score, ScoreDetail detail) {
        if (score.value() == null) {
            return null;
        }
        String rank = rankText(score.percentile());
        return switch (indicator) {
            case FOOT_TRAFFIC -> (detail.weekendFocused() ? "주말 하루 평균 유동인구 약 " : "하루 평균 유동인구 약 ")
                    + people(score.value()) + ", 서울 " + rank;
            case COMPETITION -> "같은 업종 점포 " + detail.competitorCount() + "곳, 유동인구 대비 경쟁이 적은 순으로 서울 " + rank;
            case STABILITY -> "최근 1년 같은 업종 폐업이 적은 순으로 서울 " + rank;
            case GROWTH -> growthFact(score.value());
            case YOUTH -> "20·30대 유동인구와 개인 매장 비중이 높은 순으로 서울 " + rank;
            case RENT -> "상권 임대료가 낮은 순으로 서울 " + rank;
            case ACCESSIBILITY -> detail.nearestStationName() == null ? null
                    : "가장 가까운 지하철역 " + detail.nearestStationName() + "역, 직선거리 " + detail.nearestDistanceM() + "m";
        };
    }

    private static java.util.Optional<String> rentFact(ScoreDetail detail) {
        if (detail.monthlyRent() == null) {
            return java.util.Optional.empty();
        }
        String basis = detail.rentBasis() == RentBasis.REGION
                ? "한국부동산원 상권 평균으로 추정"
                : "상권 값이 없어 서울 평균으로 추정";
        return java.util.Optional.of("예상 월 임대료 약 " + detail.monthlyRent() + "만 원 (33㎡ 매장 가정, " + basis + ")");
    }

    private static String growthFact(double growth) {
        long percent = Math.round(growth * FULL_PERCENT);
        if (Math.abs(percent) > MAX_READABLE_GROWTH_PERCENT) {
            return null;
        }
        return "1년 전 같은 분기보다 유동인구 " + (percent >= 0 ? "+" : "") + percent + "%";
    }

    static String rankText(double percentile) {
        if (percentile >= MEDIAN_PERCENTILE) {
            return "상위 " + Math.max(1, (int) Math.ceil(FULL_PERCENT - percentile)) + "%";
        }
        return "하위 " + Math.max(1, (int) Math.ceil(percentile)) + "%";
    }

    private static String people(double count) {
        if (count >= TEN_THOUSAND) {
            return String.format("%.1f만 명", count / TEN_THOUSAND);
        }
        return String.format("%,d명", Math.round(count));
    }

    private static String label(BusinessCategory category) {
        return switch (category) {
            case CAFE -> "카페·디저트";
            case FOOD -> "음식점";
            case FASHION -> "의류·잡화";
            case BEAUTY -> "뷰티";
            case CRAFT -> "공방·소품";
            case ETC -> "기타";
        };
    }

    private static String label(Budget budget) {
        return switch (budget) {
            case UNDER_10M -> "1,000만 원 이하";
            case FROM_10M_TO_30M -> "1,000~3,000만 원";
            case FROM_30M_TO_50M -> "3,000~5,000만 원";
            case OVER_50M -> "5,000만 원 이상";
            case UNDECIDED -> "정하지 않음";
        };
    }

    private static String label(OperationType operationType) {
        return switch (operationType) {
            case POPUP -> "팝업스토어 (1~3개월)";
            case TEMPORARY -> "임시 매장 (3~12개월)";
            case PERMANENT -> "정식 매장 (12개월 이상)";
        };
    }

    private static String label(Priority priority) {
        return switch (priority) {
            case FOOT_TRAFFIC -> "유동인구";
            case RENT -> "임대료";
            case COMPETITION -> "경쟁도";
            case YOUTH -> "젊은 개성";
            case ACCESSIBILITY -> "접근성";
        };
    }
}
