package com.blockpick.recommendation.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record AlleyRecommendationResponse(
        @Schema(description = "골목 코드", example = "3110562")
        String alleyId,
        @Schema(description = "순위 1~3", example = "1")
        int rank,
        @Schema(description = "화면 표시용 이름", example = "연남동 · 연트럴파크(연남동주민센터)")
        String name,
        @Schema(description = "자치구 + 행정동", example = "마포구 연남동")
        String address,
        @Schema(description = "적합도 점수 0~100", example = "82")
        int score,
        @Schema(description = "가장 강한 지표 한 줄 요약", example = "유동인구가 서울 상위 8%예요")
        String summary,
        @Schema(description = "LLM 추천 이유. 설명 생성에 실패하면 null")
        String reason,
        @Schema(description = "LLM이 쓴 창업 전 확인할 점. 설명 생성에 실패하면 null")
        String caution,
        @Schema(description = "데이터 근거 문장 최대 3개")
        List<String> highlights,
        AlleyMetricsResponse metrics,
        @Schema(description = "대표 사진 URL. 없으면 null")
        String photoUrl,
        @Schema(description = "사진 출처 표기. 사진이 없으면 null", example = "한국관광공사 · 얼스어스")
        String photoCredit) {
}
