package com.blockpick.rent.domain;

/**
 * 골목 하나의 임대료 추정. rentPerM2는 천원/㎡(월).
 * 월세는 R-ONE이 매장 면적을 주지 않아 소규모 매장 면적을 가정해 환산.
 */
public record RentEstimate(double rentPerM2, RentBasis basis, String quarter) {

    static final double ASSUMED_STORE_AREA_M2 = 33.0;
    private static final double THOUSAND_WON_PER_MAN_WON = 10.0;

    public int monthlyRentManWon() {
        return (int) Math.round(rentPerM2 * ASSUMED_STORE_AREA_M2 / THOUSAND_WON_PER_MAN_WON);
    }
}
