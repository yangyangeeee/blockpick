package com.blockpick.trend.domain;

import com.fasterxml.jackson.annotation.JsonValue;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "직전 분기 대비 순위 변동. 오르면 양수, 내리면 음수, 직전 분기에 없던 골목은 \"NEW\"",
        example = "2", oneOf = {Integer.class, String.class})
public record RankChange(Integer steps) {

    private static final String NEW = "NEW";

    public static RankChange of(Integer previousRank, int currentRank) {
        return new RankChange(previousRank == null ? null : previousRank - currentRank);
    }

    @JsonValue
    public Object value() {
        return steps == null ? NEW : steps;
    }
}
