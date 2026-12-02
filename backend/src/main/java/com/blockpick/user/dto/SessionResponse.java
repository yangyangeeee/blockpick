package com.blockpick.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record SessionResponse(
        @Schema(description = "로그인한 회원. 로그인하지 않았으면 null")
        AuthUserResponse user) {
}
