package com.blockpick.alley.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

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
import com.blockpick.alley.dto.AlleyDetailResponse;
import com.blockpick.alley.dto.PopulationSummary;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.alley.repository.AlleyRepository;
import com.blockpick.global.exception.NotFoundException;

@ExtendWith(MockitoExtension.class)
class AlleyServiceTest {

    private static final String ALLEY_CODE = "3110562";
    private static final String LATEST_QUARTER = "20262";

    @Mock
    private AlleyRepository alleyRepository;

    @Mock
    private AlleyPopulationRepository alleyPopulationRepository;

    @InjectMocks
    private AlleyService alleyService;

    @Test
    @DisplayName("골목 기본 정보와 최신 분기 인구 요약을 반환")
    void getAlley() {
        Alley alley = sampleAlley();
        AlleyPopulation population = AlleyPopulation.builder()
                .alley(alley).quarter(LATEST_QUARTER).total(1000)
                .time17To21(300)
                .build();
        given(alleyRepository.findById(ALLEY_CODE)).willReturn(Optional.of(alley));
        given(alleyPopulationRepository.findFirstByIdAlleyCodeOrderByIdQuarterDesc(ALLEY_CODE))
                .willReturn(Optional.of(population));

        AlleyDetailResponse response = alleyService.getAlley(ALLEY_CODE);

        assertThat(response.code()).isEqualTo(ALLEY_CODE);
        assertThat(response.guName()).isEqualTo("마포구");
        assertThat(response.lat()).isEqualByComparingTo("37.563765");
        assertThat(response.latestPopulation().quarter()).isEqualTo(LATEST_QUARTER);
        assertThat(response.latestPopulation().total()).isEqualTo(1000);
    }

    @Test
    @DisplayName("인구 데이터가 없으면 latestPopulation은 null")
    void getAlleyWithoutPopulation() {
        given(alleyRepository.findById(ALLEY_CODE)).willReturn(Optional.of(sampleAlley()));
        given(alleyPopulationRepository.findFirstByIdAlleyCodeOrderByIdQuarterDesc(ALLEY_CODE))
                .willReturn(Optional.empty());

        AlleyDetailResponse response = alleyService.getAlley(ALLEY_CODE);

        assertThat(response.latestPopulation()).isNull();
    }

    @Test
    @DisplayName("없는 code면 NotFoundException")
    void getAlleyNotFound() {
        given(alleyRepository.findById("0000000")).willReturn(Optional.empty());

        assertThatThrownBy(() -> alleyService.getAlley("0000000"))
                .isInstanceOf(NotFoundException.class)
                .hasMessage(AlleyService.ALLEY_NOT_FOUND_MESSAGE);
    }

    @Test
    @DisplayName("평일은 월~금 합, 주말은 토+일 합, 피크는 가장 많은 시간대")
    void summarizePopulation() {
        Alley alley = sampleAlley();
        AlleyPopulation population = AlleyPopulation.builder()
                .alley(alley).quarter(LATEST_QUARTER)
                .mon(10).tue(20).wed(30).thu(40).fri(50).sat(60).sun(70)
                .time00To06(5).time06To11(15).time11To14(90).time14To17(40)
                .time17To21(80).time21To24(10)
                .build();
        givenLatestPopulation(alley, population);

        PopulationSummary summary = alleyService.getAlley(ALLEY_CODE).latestPopulation();

        assertThat(summary.weekday()).isEqualTo(150);
        assertThat(summary.weekend()).isEqualTo(130);
        assertThat(summary.peakTimeSlot()).isEqualTo("11_14");
    }

    @Test
    @DisplayName("피크는 합계가 아니라 시간당 평균으로 비교")
    void peakTimeSlotByHourlyAverage() {
        Alley alley = sampleAlley();
        AlleyPopulation population = AlleyPopulation.builder()
                .alley(alley).quarter(LATEST_QUARTER)
                .time00To06(120).time11To14(90)
                .build();
        givenLatestPopulation(alley, population);

        PopulationSummary summary = alleyService.getAlley(ALLEY_CODE).latestPopulation();

        assertThat(summary.peakTimeSlot()).isEqualTo("11_14");
    }

    @Test
    @DisplayName("시간당 평균이 같으면 이른 시간대를 피크로")
    void peakTimeSlotTieBreak() {
        Alley alley = sampleAlley();
        AlleyPopulation population = AlleyPopulation.builder()
                .alley(alley).quarter(LATEST_QUARTER)
                .time14To17(60).time21To24(60)
                .build();
        givenLatestPopulation(alley, population);

        PopulationSummary summary = alleyService.getAlley(ALLEY_CODE).latestPopulation();

        assertThat(summary.peakTimeSlot()).isEqualTo("14_17");
    }

    private void givenLatestPopulation(Alley alley, AlleyPopulation population) {
        given(alleyRepository.findById(ALLEY_CODE)).willReturn(Optional.of(alley));
        given(alleyPopulationRepository.findFirstByIdAlleyCodeOrderByIdQuarterDesc(ALLEY_CODE))
                .willReturn(Optional.of(population));
    }

    private Alley sampleAlley() {
        return Alley.builder()
                .code(ALLEY_CODE)
                .name("연트럴파크(연남동주민센터)")
                .displayName("연남동 · 연트럴파크(연남동주민센터)")
                .guName("마포구")
                .dongName("연남동")
                .lat(new BigDecimal("37.563765"))
                .lng(new BigDecimal("126.923339"))
                .build();
    }
}
