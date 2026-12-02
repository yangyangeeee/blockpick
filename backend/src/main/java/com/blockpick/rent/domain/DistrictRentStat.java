package com.blockpick.rent.domain;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** R-ONE 상권별 분기 임대 시세 */
@Entity
@Table(name = "district_rent_stat")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class DistrictRentStat {

    @EmbeddedId
    private DistrictRentStatId id;

    @Column(name = "vacancy_rate_1f", precision = 5, scale = 2)
    private BigDecimal vacancyRate1f;

    @Column(precision = 5, scale = 2)
    private BigDecimal vacancyRateSmall;

    // 천원/㎡ (월)
    @Column(name = "rent_per_m2", precision = 8, scale = 2)
    private BigDecimal rentPerM2;

    @Column(nullable = false)
    private LocalDateTime fetchedAt;

    public DistrictRentStat(int roneRegionCode, String quarter, BigDecimal vacancyRate1f,
            BigDecimal vacancyRateSmall, BigDecimal rentPerM2) {
        this.id = new DistrictRentStatId(roneRegionCode, quarter);
        this.vacancyRate1f = vacancyRate1f;
        this.vacancyRateSmall = vacancyRateSmall;
        this.rentPerM2 = rentPerM2;
        this.fetchedAt = LocalDateTime.now();
    }

    public int getRoneRegionCode() {
        return id.getRoneRegionCode();
    }
}
