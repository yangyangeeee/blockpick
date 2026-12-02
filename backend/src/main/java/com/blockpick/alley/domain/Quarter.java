package com.blockpick.alley.domain;

import java.time.DayOfWeek;
import java.time.LocalDate;

public record Quarter(int year, int quarter) {

    private static final int CODE_LENGTH = 5;
    private static final int MONTHS_PER_QUARTER = 3;
    private static final int QUARTERS_PER_YEAR = 4;

    public static Quarter parse(String code) {
        if (code == null || code.length() != CODE_LENGTH) {
            throw new IllegalArgumentException("분기 코드 형식이 아님: " + code);
        }
        return new Quarter(Integer.parseInt(code.substring(0, 4)), code.charAt(4) - '0');
    }

    public String code() {
        return String.valueOf(year) + quarter;
    }

    public Quarter minusQuarters(int count) {
        int index = year * QUARTERS_PER_YEAR + (quarter - 1) - count;
        return new Quarter(index / QUARTERS_PER_YEAR, index % QUARTERS_PER_YEAR + 1);
    }

    public Quarter sameQuarterLastYear() {
        return minusQuarters(QUARTERS_PER_YEAR);
    }

    public int totalDays() {
        return (int) firstDay().datesUntil(lastDay().plusDays(1)).count();
    }

    public LocalDate firstDay() {
        return LocalDate.of(year, (quarter - 1) * MONTHS_PER_QUARTER + 1, 1);
    }

    public LocalDate lastDay() {
        return firstDay().plusMonths(MONTHS_PER_QUARTER).minusDays(1);
    }

    public int countDays(DayOfWeek day) {
        return (int) firstDay().datesUntil(lastDay().plusDays(1))
                .filter(date -> date.getDayOfWeek() == day)
                .count();
    }

    public String label() {
        return year + " Q" + quarter;
    }
}
