package com.blockpick.rent.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class RentTableTest {

    private static final String QUARTER = "20263";
    private static final String SEOGYO = "11440660";

    @Test
    @DisplayName("한 행정동이 여러 상권에 걸치면 신뢰도가 가장 높은 상권 값을 씀")
    void bestConfidenceRegion() {
        RentTable table = RentTable.of(QUARTER,
                List.of(stat(520001, "60"), stat(520002, "40"), stat(RoneRegion.SEOUL_CODE, "53")),
                List.of(mapping(520001, SEOGYO, "중"), mapping(520002, SEOGYO, "상")));

        RentEstimate estimate = table.estimate(SEOGYO);

        assertThat(estimate.rentPerM2()).isEqualTo(40.0);
        assertThat(estimate.basis()).isEqualTo(RentBasis.REGION);
    }

    @Test
    @DisplayName("신뢰도가 같으면 평균")
    void averageOfSameConfidence() {
        RentTable table = RentTable.of(QUARTER,
                List.of(stat(520001, "60"), stat(520002, "40")),
                List.of(mapping(520001, SEOGYO, "상"), mapping(520002, SEOGYO, "상")));

        assertThat(table.estimate(SEOGYO).rentPerM2()).isEqualTo(50.0);
    }

    @Test
    @DisplayName("매핑이 없거나 상권에 임대료가 없으면 서울 평균")
    void seoulFallback() {
        RentTable table = RentTable.of(QUARTER,
                List.of(stat(520001, null), stat(RoneRegion.SEOUL_CODE, "53")),
                List.of(mapping(520001, SEOGYO, "상")));

        assertThat(table.estimate(SEOGYO).basis()).isEqualTo(RentBasis.SEOUL_AVERAGE);
        assertThat(table.estimate("99999999").rentPerM2()).isEqualTo(53.0);
    }

    @Test
    @DisplayName("시세를 아직 받지 않았으면 추정하지 않음")
    void emptyTable() {
        assertThat(RentTable.empty().estimate(SEOGYO)).isNull();
    }

    @Test
    @DisplayName("월세는 ㎡당 임대료(천원) × 33㎡를 만 원으로 환산")
    void monthlyRent() {
        assertThat(new RentEstimate(45.1, RentBasis.REGION, QUARTER).monthlyRentManWon()).isEqualTo(149);
    }

    @Test
    @DisplayName("공간 화면 시세는 상권의 1층 공실률과 임대료, 매핑이 없으면 서울 전체")
    void regionStats() {
        RentTable table = RentTable.of(QUARTER,
                List.of(new DistrictRentStat(520001, QUARTER, new BigDecimal("4.82"), null, new BigDecimal("36.67")),
                        new DistrictRentStat(RoneRegion.SEOUL_CODE, QUARTER, new BigDecimal("4.90"), null,
                                new BigDecimal("53.08"))),
                List.of(mapping(520001, SEOGYO, "상")));

        RegionRentStats region = table.regionStats(SEOGYO).orElseThrow();
        RegionRentStats seoul = table.regionStats("99999999").orElseThrow();

        assertThat(region.regionCodes()).containsExactly(520001);
        assertThat(region.vacancyRate1f()).isEqualTo(4.82);
        assertThat(region.basis()).isEqualTo(RentBasis.REGION);
        assertThat(seoul.basis()).isEqualTo(RentBasis.SEOUL_AVERAGE);
        assertThat(seoul.rentPerM2()).isEqualTo(53.08);
        assertThat(RentTable.empty().regionStats(SEOGYO)).isEmpty();
    }

    private DistrictRentStat stat(int region, String rent) {
        return new DistrictRentStat(region, QUARTER, null, null, rent == null ? null : new BigDecimal(rent));
    }

    private RoneRegionDong mapping(int region, String dongCode, String confidence) {
        return new RoneRegionDong(region, dongCode, "서교동", confidence);
    }
}
