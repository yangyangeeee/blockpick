package com.blockpick.saved.dto;

import java.time.LocalDateTime;

import com.blockpick.saved.domain.ScoreBasis;

import io.swagger.v3.oas.annotations.media.Schema;

public record SavedAlleyResponse(
        @Schema(description = "골목 코드", example = "3110562")
        String alleyId,
        @Schema(description = "화면 표시용 이름", example = "연남동 · 연트럴파크(연남동주민센터)")
        String name,
        @Schema(description = "자치구 + 행정동", example = "마포구 연남동")
        String address,
        @Schema(description = "저장할 때 보던 점수", example = "87")
        Integer score,
        @Schema(description = "점수 기준", example = "CONDITIONS")
        ScoreBasis scoreBasis,
        @Schema(description = "목록용 사진 URL. 없으면 null")
        String photoUrl,
        @Schema(description = "저장한 시각")
        LocalDateTime savedAt,
        @Schema(description = "분기 순위 점수의 직전 분기 대비 변화. 계산할 수 없으면 0", example = "3")
        int scoreChange) {
}
