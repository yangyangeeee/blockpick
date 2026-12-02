package com.blockpick.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record EmailAvailabilityResponse(
        @Schema(description = "가입하지 않은 이메일이면 true", example = "true")
        boolean available) {
}
