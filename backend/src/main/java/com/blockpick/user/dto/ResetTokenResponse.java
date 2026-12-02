package com.blockpick.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record ResetTokenResponse(
        @Schema(description = "재설정할 계정 이메일", example = "user@example.com")
        String email) {
}
