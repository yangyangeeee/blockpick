package com.blockpick.user.dto;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.user.domain.StartupStage;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import io.swagger.v3.oas.annotations.media.Schema;

public record ProfileUpdateRequest(
        @Schema(description = "2~10자", example = "골목탐험가") @NotBlank @Size(min = 2, max = 10) String nickname,
        @Schema(description = "관심 업종. 없으면 null", example = "CAFE") BusinessCategory category,
        @Schema(example = "PREPARING") @NotNull StartupStage stage) {
}
