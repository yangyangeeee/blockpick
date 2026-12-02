package com.blockpick.alley.domain;

import java.time.DayOfWeek;
import java.util.Arrays;
import java.util.Comparator;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "alley_population")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AlleyPopulation {

    @EmbeddedId
    private AlleyPopulationId id;

    @MapsId("alleyCode")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alley_code")
    private Alley alley;

    @Column(nullable = false)
    private int total;

    @Column(nullable = false)
    private int male;

    @Column(nullable = false)
    private int female;

    @Column(name = "age_10", nullable = false)
    private int age10;

    @Column(name = "age_20", nullable = false)
    private int age20;

    @Column(name = "age_30", nullable = false)
    private int age30;

    @Column(name = "age_40", nullable = false)
    private int age40;

    @Column(name = "age_50", nullable = false)
    private int age50;

    @Column(name = "age_60_plus", nullable = false)
    private int age60Plus;

    @Column(name = "time_00_06", nullable = false)
    private int time00To06;

    @Column(name = "time_06_11", nullable = false)
    private int time06To11;

    @Column(name = "time_11_14", nullable = false)
    private int time11To14;

    @Column(name = "time_14_17", nullable = false)
    private int time14To17;

    @Column(name = "time_17_21", nullable = false)
    private int time17To21;

    @Column(name = "time_21_24", nullable = false)
    private int time21To24;

    @Column(nullable = false)
    private int mon;

    @Column(nullable = false)
    private int tue;

    @Column(nullable = false)
    private int wed;

    @Column(nullable = false)
    private int thu;

    @Column(nullable = false)
    private int fri;

    @Column(nullable = false)
    private int sat;

    @Column(nullable = false)
    private int sun;

    @Builder
    private AlleyPopulation(Alley alley, String quarter, int total, int male, int female,
            int age10, int age20, int age30, int age40, int age50, int age60Plus,
            int time00To06, int time06To11, int time11To14, int time14To17, int time17To21,
            int time21To24, int mon, int tue, int wed, int thu, int fri, int sat, int sun) {
        this.id = new AlleyPopulationId(alley.getCode(), quarter);
        this.alley = alley;
        this.total = total;
        this.male = male;
        this.female = female;
        this.age10 = age10;
        this.age20 = age20;
        this.age30 = age30;
        this.age40 = age40;
        this.age50 = age50;
        this.age60Plus = age60Plus;
        this.time00To06 = time00To06;
        this.time06To11 = time06To11;
        this.time11To14 = time11To14;
        this.time14To17 = time14To17;
        this.time17To21 = time17To21;
        this.time21To24 = time21To24;
        this.mon = mon;
        this.tue = tue;
        this.wed = wed;
        this.thu = thu;
        this.fri = fri;
        this.sat = sat;
        this.sun = sun;
    }

    public String getQuarter() {
        return id.getQuarter();
    }

    public int countOn(DayOfWeek day) {
        return switch (day) {
            case MONDAY -> mon;
            case TUESDAY -> tue;
            case WEDNESDAY -> wed;
            case THURSDAY -> thu;
            case FRIDAY -> fri;
            case SATURDAY -> sat;
            case SUNDAY -> sun;
        };
    }

    public int dailyAverageOn(DayOfWeek day) {
        int days = Quarter.parse(getQuarter()).countDays(day);
        return Math.round((float) countOn(day) / days);
    }

    public double dailyAverage() {
        return (double) total / Quarter.parse(getQuarter()).totalDays();
    }

    public int weekendDailyAverage() {
        Quarter quarter = Quarter.parse(getQuarter());
        int weekendDays = quarter.countDays(DayOfWeek.SATURDAY) + quarter.countDays(DayOfWeek.SUNDAY);
        return Math.round((float) (sat + sun) / weekendDays);
    }

    public Double youngRatio() {
        if (total == 0) {
            return null;
        }
        return (double) (age20 + age30) / total;
    }

    public TimeSlot peakTimeSlot() {
        return Arrays.stream(TimeSlot.values())
                .max(Comparator.comparingDouble(slot -> slot.hourlyAverageIn(this)))
                .orElseThrow();
    }
}
