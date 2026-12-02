package com.blockpick.rent.client;

public record RoneRow(int regionCode, String period, double value) {

    private static final int YEAR_LENGTH = 4;

    public static String quarterCodeOf(String period) {
        int quarter = Integer.parseInt(period.substring(YEAR_LENGTH));
        return period.substring(0, YEAR_LENGTH) + quarter;
    }
}
