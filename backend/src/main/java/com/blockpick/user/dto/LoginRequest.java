package com.blockpick.user.dto;

import jakarta.validation.constraints.NotBlank;

import io.swagger.v3.oas.annotations.media.Schema;

public record LoginRequest(
        @Schema(example = "user@example.com") @NotBlank String email,
        @Schema(example = "password123") @NotBlank String password) {
}
