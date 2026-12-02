package com.blockpick.trend.dto;

import com.blockpick.trend.domain.RankChange;

import io.swagger.v3.oas.annotations.media.Schema;

public record RankedAlleyResponse(
        @Schema(description = "골목 코드", example = "3110562")
        String alleyId,
        @Schema(description = "고른 지역 안에서의 순위", example = "1")
        int rank,
        @Schema(description = "화면 표시용 이름", example = "연남동 · 연트럴파크(연남동주민센터)")
        String name,
        @Schema(description = "자치구", example = "마포구")
        String districtName,
        @Schema(description = "순위 점수 0~100", example = "87")
        int score,
        RankChange rankChange,
        @Schema(description = "목록용 사진 URL. 없으면 null")
        String photoUrl) {
}
