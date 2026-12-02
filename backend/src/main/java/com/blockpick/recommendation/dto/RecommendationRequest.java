package com.blockpick.recommendation.dto;

import java.util.List;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.recommendation.domain.Budget;
import com.blockpick.recommendation.domain.OperationType;
import com.blockpick.recommendation.domain.Priority;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RecommendationRequest(
        @Schema(description = "업종", example = "CAFE")
        @NotNull BusinessCategory category,
        @Schema(description = "예산. 임대료 데이터 연결 전까지 점수에 반영하지 않음", example = "FROM_10M_TO_30M")
        @NotNull Budget budget,
        @NotNull @Valid AreaCondition area,
        @Schema(description = "운영 형태", example = "PERMANENT")
        @NotNull OperationType operationType,
        @Schema(description = "중요 요소 최대 2개. 고른 항목의 가중치 2배", example = "[\"FOOT_TRAFFIC\", \"COMPETITION\"]")
        @NotNull @Size(max = 2) List<Priority> priorities) {

    public RecommendationRequest normalized() {
        List<Priority> sorted = priorities.stream().distinct().sorted().toList();
        return new RecommendationRequest(category, budget, area, operationType, sorted);
    }

    public List<Priority> unsupportedPriorities() {
        return priorities.stream().filter(priority -> priority.indicator().isEmpty()).toList();
    }
}
