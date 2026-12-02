package com.blockpick.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import io.swagger.v3.oas.annotations.media.Schema;

public record PasswordResetRequest(
        @Schema(example = "user@example.com") @NotBlank @Email String email) {
}
