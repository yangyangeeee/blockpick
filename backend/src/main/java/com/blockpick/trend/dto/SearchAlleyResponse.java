package com.blockpick.trend.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record SearchAlleyResponse(
        @Schema(description = "골목 코드", example = "3110562")
        String alleyId,
        @Schema(description = "화면 표시용 이름", example = "연남동 · 연트럴파크(연남동주민센터)")
        String name,
        @Schema(description = "자치구 + 행정동", example = "마포구 연남동")
        String address,
        @Schema(description = "업종 기준 순위 점수 0~100", example = "87")
        int score,
        @Schema(description = "강한 지표 태그 (최대 2개)", example = "[\"유동인구 서울 상위 3%\"]")
        List<String> tags,
        @Schema(description = "목록용 사진 URL. 없으면 null")
        String photoUrl) {
}
