package com.blockpick.safety.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record UnavailableInfoResponse(
        @Schema(example = "지반침하 이력")
        String label,
        @Schema(description = "골목 단위로 볼 수 없는 이유", example = "지자체 단위 통계만")
        String reason) {
}
