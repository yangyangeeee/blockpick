package com.blockpick.recommendation.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AreaCondition(
        @Schema(description = "지역 ID", example = "11440-yeonnam")
        @NotBlank String id,
        @Schema(description = "DISTRICT(구) / LOCAL(세부 지역)", example = "LOCAL")
        @NotBlank String kind,
        @Schema(description = "지역 이름", example = "연남동")
        @NotBlank String name,
        @Schema(description = "자치구 코드 5자리", example = "11440")
        @NotBlank @Pattern(regexp = "\\d{5}") String districtCode,
        @Schema(description = "자치구 이름", example = "마포구")
        @NotBlank String districtName,
        @Schema(description = "화면에 표시하는 골목 수", example = "12")
        int alleyCount) {
}
