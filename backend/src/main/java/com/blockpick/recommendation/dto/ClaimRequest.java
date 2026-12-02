package com.blockpick.recommendation.dto;

import java.util.List;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import io.swagger.v3.oas.annotations.media.Schema;

public record ClaimRequest(
        @Schema(description = "로그인 전에 이 브라우저에서 받은 추천 ID 목록", example = "[\"12\", \"15\"]")
        @NotNull @Size(max = 50) List<String> ids) {
}
