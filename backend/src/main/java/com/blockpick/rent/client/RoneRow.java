package com.blockpick.rent.client;

/** R-ONE 통계표 데이터 한 행. period는 YYYYQQ (예: 202603 = 2026년 3분기) */
public record RoneRow(int regionCode, String period, double value) {

    private static final int YEAR_LENGTH = 4;

    public static String quarterCodeOf(String period) {
        int quarter = Integer.parseInt(period.substring(YEAR_LENGTH));
        return period.substring(0, YEAR_LENGTH) + quarter;
    }
}
