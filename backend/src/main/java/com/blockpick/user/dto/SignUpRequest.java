package com.blockpick.user.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import io.swagger.v3.oas.annotations.media.Schema;

public record SignUpRequest(
        @Schema(example = "user@example.com") @NotBlank @Email @Size(max = 255) String email,
        @Schema(description = "8자 이상", example = "password123") @NotBlank @Size(min = 8, max = 64) String password,
        @Schema(description = "2~10자", example = "골목탐험가") @NotBlank @Size(min = 2, max = 10) String nickname,
        @NotNull @Valid Agreements agreements) {
}
