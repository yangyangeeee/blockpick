package com.blockpick.rent.domain;

public record RentEstimate(double rentPerM2, RentBasis basis, String quarter) {

    static final double ASSUMED_STORE_AREA_M2 = 33.0;
    private static final double THOUSAND_WON_PER_MAN_WON = 10.0;

    public int monthlyRentManWon() {
        return (int) Math.round(rentPerM2 * ASSUMED_STORE_AREA_M2 / THOUSAND_WON_PER_MAN_WON);
    }
}
