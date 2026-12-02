package com.blockpick.recommendation.domain;

import com.blockpick.rent.domain.RentBasis;

/**
 * 예상 월세가 예산 기준보다 20% 넘게 비싸면, 넘은 만큼 감점 (10%p당 5점, 최대 20점).
 * 임대료가 상권 단위 추정이라 후보에서 빼지 않고 감점만 함.
 */
public final class BudgetPenalty {

    static final double TOLERANCE_RATIO = 1.2;
    static final double POINTS_PER_RATIO = 50.0;
    static final double MAX_PENALTY = 20.0;
    // 서울 평균으로 대신한 추정은 신뢰도가 낮아 절반만 반영
    static final double SEOUL_AVERAGE_FACTOR = 0.5;

    private BudgetPenalty() {
    }

    public static double of(Budget budget, Integer monthlyRent, RentBasis basis) {
        Integer cap = budget.monthlyRentCap();
        if (cap == null || monthlyRent == null) {
            return 0;
        }
        double ratio = (double) monthlyRent / cap;
        if (ratio <= TOLERANCE_RATIO) {
            return 0;
        }
        double penalty = Math.min(MAX_PENALTY, (ratio - TOLERANCE_RATIO) * POINTS_PER_RATIO);
        return basis == RentBasis.SEOUL_AVERAGE ? penalty * SEOUL_AVERAGE_FACTOR : penalty;
    }
}
