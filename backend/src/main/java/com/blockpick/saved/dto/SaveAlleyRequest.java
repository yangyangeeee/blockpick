package com.blockpick.saved.dto;

import com.blockpick.saved.domain.ScoreBasis;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import io.swagger.v3.oas.annotations.media.Schema;

public record SaveAlleyRequest(
        @Schema(description = "저장할 때 보던 점수. 없으면 null", example = "87") @Min(0) @Max(100) Integer score,
        @Schema(description = "CONDITIONS(추천 조건 점수) 또는 TREND(분기 순위 점수). 없으면 TREND", example = "CONDITIONS")
        ScoreBasis scoreBasis) {

    public ScoreBasis scoreBasisOrDefault() {
        return scoreBasis == null ? ScoreBasis.TREND : scoreBasis;
    }
}
