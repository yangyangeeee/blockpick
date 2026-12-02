package com.blockpick.user.dto;

import com.blockpick.user.domain.User;

import io.swagger.v3.oas.annotations.media.Schema;

public record AuthUserResponse(
        @Schema(description = "회원 ID", example = "1")
        String id,
        @Schema(description = "이메일", example = "user@example.com")
        String email,
        @Schema(description = "닉네임", example = "골목탐험가")
        String nickname) {

    public static AuthUserResponse of(User user) {
        return new AuthUserResponse(String.valueOf(user.getId()), user.getEmail(), user.getNickname());
    }
}
