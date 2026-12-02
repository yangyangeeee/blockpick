package com.blockpick.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import io.swagger.v3.oas.annotations.media.Schema;

public record PasswordChangeRequest(
        @Schema(example = "password123") @NotBlank String currentPassword,
        @Schema(description = "8자 이상", example = "newpassword1") @NotBlank @Size(min = 8, max = 64) String newPassword) {
}
