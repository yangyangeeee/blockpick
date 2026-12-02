package com.blockpick.alley.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.DayOfWeek;
import java.time.LocalDate;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class QuarterTest {

    @Test
    @DisplayName("분기 코드를 연도·분기로 읽고 첫날·마지막 날을 계산")
    void parse() {
        Quarter quarter = Quarter.parse("20263");

        assertThat(quarter.firstDay()).isEqualTo(LocalDate.of(2026, 7, 1));
        assertThat(quarter.lastDay()).isEqualTo(LocalDate.of(2026, 9, 30));
        assertThat(quarter.label()).isEqualTo("2026 Q3");
    }

    @Test
    @DisplayName("분기 안의 요일 수: 2026년 1분기(1/1 목요일, 90일)는 수요일만 12번")
    void countDays() {
        Quarter quarter = Quarter.parse("20261");

        assertThat(quarter.countDays(DayOfWeek.THURSDAY)).isEqualTo(13);
        assertThat(quarter.countDays(DayOfWeek.WEDNESDAY)).isEqualTo(12);
    }

    @Test
    @DisplayName("분기 빼기는 연도를 넘어감, 1년 전 같은 분기")
    void minusQuarters() {
        Quarter quarter = Quarter.parse("20262");

        assertThat(quarter.minusQuarters(2).code()).isEqualTo("20254");
        assertThat(quarter.sameQuarterLastYear().code()).isEqualTo("20252");
        assertThat(quarter.totalDays()).isEqualTo(91);
    }

    @Test
    @DisplayName("5자리가 아니면 예외")
    void invalidCode() {
        assertThatThrownBy(() -> Quarter.parse("2026"))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
