package com.blockpick.alley.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verifyNoInteractions;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.domain.AlleyPopulation;
import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.alley.dto.AlleyDetailResponse;
import com.blockpick.alley.dto.DailyFootTraffic;
import com.blockpick.alley.dto.HourRange;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.alley.repository.AlleyRepository;
import com.blockpick.alley.repository.AlleyStoreStatRepository;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.photo.service.PhotoService;
import com.blockpick.trend.service.TrendService;

@ExtendWith(MockitoExtension.class)
class AlleyServiceTest {

    private static final String ALLEY_CODE = "3110562";
    private static final String QUARTER_WITH_13_EACH_DAY = "20262";

    @Mock
    private AlleyRepository alleyRepository;

    @Mock
    private AlleyPopulationRepository alleyPopulationRepository;

    @Mock
    private AlleyStoreStatRepository alleyStoreStatRepository;

    @Mock
    private TrendService trendService;

    @Mock
    private PhotoService photoService;

    @InjectMocks
    private AlleyService alleyService;

    @Test
    @DisplayName("골목 기본 정보와 표시용 값을 반환하고, 데이터가 없는 필드는 null")
    void getAlleyDetail() {
        Alley alley = sampleAlley();
        givenLatestPopulation(alley, populationBuilder(alley).build());
        given(trendService.scoreOf(ALLEY_CODE, null)).willReturn(87);

        AlleyDetailResponse response = alleyService.getAlleyDetail(ALLEY_CODE, null);

        assertThat(response.alleyId()).isEqualTo(ALLEY_CODE);
        assertThat(response.name()).isEqualTo("연남동 · 연트럴파크(연남동주민센터)");
        assertThat(response.address()).isEqualTo("마포구 연남동");
        assertThat(response.districtNameEn()).isEqualTo("Mapo-gu");
        assertThat(response.footTrafficPeriod()).isEqualTo("2026 Q2");
        assertThat(response.description()).isNull();
        assertThat(response.weeklyScore()).isEqualTo(87);
        assertThat(response.keywords()).isNull();
    }

    @Test
    @DisplayName("유동인구 데이터가 없으면 요일 목록은 비고 기간·피크는 null")
    void getAlleyDetailWithoutPopulation() {
        given(alleyRepository.findById(ALLEY_CODE)).willReturn(Optional.of(sampleAlley()));
        given(alleyPopulationRepository.findFirstByIdAlleyCodeOrderByIdQuarterDesc(ALLEY_CODE))
                .willReturn(Optional.empty());

        AlleyDetailResponse response = alleyService.getAlleyDetail(ALLEY_CODE, null);

        assertThat(response.dailyFootTraffic()).isEmpty();
        assertThat(response.footTrafficPeriod()).isNull();
        assertThat(response.peakHours()).isNull();
    }

    @Test
    @DisplayName("없는 code면 NotFoundException")
    void getAlleyDetailNotFound() {
        given(alleyRepository.findById("0000000")).willReturn(Optional.empty());

        assertThatThrownBy(() -> alleyService.getAlleyDetail("0000000", null))
                .isInstanceOf(NotFoundException.class)
                .hasMessage(AlleyService.ALLEY_NOT_FOUND_MESSAGE);
    }

    @Test
    @DisplayName("요일 값은 분기 합계를 그 분기의 해당 요일 수로 나눈 하루 평균")
    void dailyFootTrafficIsAveragePerDay() {
        Alley alley = sampleAlley();
        givenLatestPopulation(alley, populationBuilder(alley).mon(1300).sun(2600).build());

        AlleyDetailResponse response = alleyService.getAlleyDetail(ALLEY_CODE, null);

        assertThat(response.dailyFootTraffic()).hasSize(7);
        assertThat(response.dailyFootTraffic().getFirst()).isEqualTo(new DailyFootTraffic("MON", 100));
        assertThat(response.dailyFootTraffic().getLast()).isEqualTo(new DailyFootTraffic("SUN", 200));
    }

    @Test
    @DisplayName("피크는 합계가 아니라 시간당 평균으로 비교")
    void peakHoursByHourlyAverage() {
        Alley alley = sampleAlley();
        givenLatestPopulation(alley, populationBuilder(alley).time00To06(120).time11To14(90).build());

        AlleyDetailResponse response = alleyService.getAlleyDetail(ALLEY_CODE, null);

        assertThat(response.peakHours()).isEqualTo(new HourRange(11, 14));
    }

    @Test
    @DisplayName("시간당 평균이 같으면 이른 시간대를 피크로")
    void peakHoursTieBreak() {
        Alley alley = sampleAlley();
        givenLatestPopulation(alley, populationBuilder(alley).time14To17(60).time21To24(60).build());

        AlleyDetailResponse response = alleyService.getAlleyDetail(ALLEY_CODE, null);

        assertThat(response.peakHours()).isEqualTo(new HourRange(14, 17));
    }

    @Test
    @DisplayName("업종을 주면 그 업종 코드들의 최신 분기 점포 수 합")
    void competitorCountForCategory() {
        Alley alley = sampleAlley();
        givenLatestPopulation(alley, populationBuilder(alley).build());
        given(alleyStoreStatRepository.sumLatestStoreCount(ALLEY_CODE,
                BusinessCategory.CAFE.getStoreCategoryCodes())).willReturn(85L);

        AlleyDetailResponse response = alleyService.getAlleyDetail(ALLEY_CODE, BusinessCategory.CAFE);

        assertThat(response.competitorCount()).isEqualTo(85);
    }

    @Test
    @DisplayName("업종이 없거나 ETC면 경쟁 점포 수는 null이고 조회하지 않음")
    void competitorCountWithoutCategory() {
        Alley alley = sampleAlley();
        givenLatestPopulation(alley, populationBuilder(alley).build());

        assertThat(alleyService.getAlleyDetail(ALLEY_CODE, null).competitorCount()).isNull();
        assertThat(alleyService.getAlleyDetail(ALLEY_CODE, BusinessCategory.ETC).competitorCount()).isNull();
        verifyNoInteractions(alleyStoreStatRepository);
    }

    private void givenLatestPopulation(Alley alley, AlleyPopulation population) {
        given(alleyRepository.findById(ALLEY_CODE)).willReturn(Optional.of(alley));
        given(alleyPopulationRepository.findFirstByIdAlleyCodeOrderByIdQuarterDesc(ALLEY_CODE))
                .willReturn(Optional.of(population));
    }

    private AlleyPopulation.AlleyPopulationBuilder populationBuilder(Alley alley) {
        return AlleyPopulation.builder().alley(alley).quarter(QUARTER_WITH_13_EACH_DAY);
    }

    private Alley sampleAlley() {
        return Alley.builder()
                .code(ALLEY_CODE)
                .name("연트럴파크(연남동주민센터)")
                .displayName("연남동 · 연트럴파크(연남동주민센터)")
                .guCode("11440")
                .guName("마포구")
                .dongName("연남동")
                .lat(new BigDecimal("37.563765"))
                .lng(new BigDecimal("126.923339"))
                .build();
    }
}
