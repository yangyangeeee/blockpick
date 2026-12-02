package com.blockpick.global.exception;

import io.swagger.v3.oas.annotations.media.Schema;

public record ErrorResponse(
        @Schema(description = "사용자에게 보여 줄 수 있는 에러 문장", example = "골목을 찾을 수 없어요")
        String message) {
}
