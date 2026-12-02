package com.blockpick.recommendation.domain;

import com.blockpick.rent.domain.RentBasis;

public final class BudgetPenalty {

    static final double TOLERANCE_RATIO = 1.2;
    static final double POINTS_PER_RATIO = 50.0;
    static final double MAX_PENALTY = 20.0;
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
