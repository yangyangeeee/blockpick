package com.blockpick.trend.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record TrendingAlleyResponse(
        @Schema(description = "골목 코드", example = "3110562")
        String alleyId,
        @Schema(description = "서울 전체 순위", example = "1")
        int rank,
        @Schema(description = "화면 표시용 이름", example = "연남동 · 연트럴파크(연남동주민센터)")
        String name,
        @Schema(description = "자치구 + 행정동", example = "마포구 연남동")
        String address,
        @Schema(description = "순위 점수 0~100", example = "87")
        int score,
        @Schema(description = "가장 강한 지표 한 줄 요약", example = "1년 새 유동인구가 24% 늘었어요")
        String summary,
        @Schema(description = "대표 사진 URL. 없으면 null")
        String photoUrl,
        @Schema(description = "사진 출처 표기. 사진이 없으면 null", example = "한국관광공사 · 얼스어스")
        String photoCredit) {
}
