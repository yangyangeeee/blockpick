package com.blockpick.alley.dto;

import java.math.BigDecimal;
import java.util.List;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.domain.AlleyPopulation;
import com.blockpick.alley.domain.DistrictEnglishName;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.photo.domain.AlleyPhoto;

import io.swagger.v3.oas.annotations.media.Schema;

public record AlleyDetailResponse(
        @Schema(description = "골목 코드", example = "3110562")
        String alleyId,
        @Schema(description = "화면 표시용 이름", example = "연남동 · 연트럴파크(연남동주민센터)")
        String name,
        @Schema(description = "자치구 + 행정동", example = "마포구 연남동")
        String address,
        @Schema(description = "자치구 영문 이름", example = "Mapo-gu")
        String districtNameEn,
        @Schema(description = "골목 소개. LLM 단계 전까지 null")
        String description,
        @Schema(description = "최신 분기 순위 점수 0~100 (category 기준, 없으면 전 업종). 순위 계산 전이면 null", example = "87")
        Integer weeklyScore,
        @Schema(description = "대표 사진 URL. 없으면 null")
        String photoUrl,
        @Schema(description = "사진 출처 표기. 사진이 없으면 null", example = "한국관광공사 · 얼스어스")
        String photoCredit,
        @Schema(description = "동네 키워드. LLM 단계 전까지 null")
        List<String> keywords,
        @Schema(description = "위도", example = "37.563765")
        BigDecimal lat,
        @Schema(description = "경도", example = "126.923339")
        BigDecimal lng,
        @Schema(description = "골목 상권 면적(㎡)", example = "84720")
        int areaM2,
        @Schema(description = "유동인구 기준 분기. 데이터가 없으면 null", example = "2026 Q2")
        String footTrafficPeriod,
        @Schema(description = "요일별 하루 평균 유동인구 (월~일). 데이터가 없으면 빈 배열")
        List<DailyFootTraffic> dailyFootTraffic,
        @Schema(description = "시간당 평균 유동인구가 가장 많은 시간대. 데이터가 없으면 null")
        HourRange peakHours,
        @Schema(description = "같은 업종 점포 수. category가 없거나 ETC면 null", example = "85")
        Integer competitorCount) {

    private static final String ADDRESS_SEPARATOR = " ";

    public static AlleyDetailResponse of(Alley alley, AlleyPopulation population, Integer competitorCount,
            Integer weeklyScore, AlleyPhoto photo) {
        boolean hasPopulation = population != null;
        return new AlleyDetailResponse(
                alley.getCode(),
                alley.getDisplayName(),
                alley.getGuName() + ADDRESS_SEPARATOR + alley.getDongName(),
                DistrictEnglishName.of(alley.getGuCode()),
                null,
                weeklyScore,
                photo == null ? null : photo.getImageUrl(),
                photo == null ? null : photo.credit(),
                null,
                alley.getLat(),
                alley.getLng(),
                alley.getAreaM2(),
                hasPopulation ? Quarter.parse(population.getQuarter()).label() : null,
                hasPopulation ? DailyFootTraffic.listFrom(population) : List.of(),
                hasPopulation ? HourRange.from(population.peakTimeSlot()) : null,
                competitorCount);
    }
}
