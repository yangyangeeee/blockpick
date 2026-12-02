package com.blockpick.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import io.swagger.v3.oas.annotations.media.Schema;

public record NewPasswordRequest(
        @Schema(description = "8자 이상", example = "newpassword1") @NotBlank @Size(min = 8, max = 64) String password) {
}
