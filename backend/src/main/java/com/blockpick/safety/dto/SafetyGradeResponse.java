package com.blockpick.safety.dto;

import java.time.LocalDate;

import com.blockpick.safety.domain.SafetyGrade;

import io.swagger.v3.oas.annotations.media.Schema;

public record SafetyGradeResponse(
        @Schema(example = "전기")
        String field,
        @Schema(description = "안전등급. 공개된 값이 없으면 null", example = "B")
        String grade,
        @Schema(description = "점검일. 없으면 null", example = "2025-12-31")
        LocalDate date) {

    public static SafetyGradeResponse from(SafetyGrade grade) {
        return new SafetyGradeResponse(grade.field(), grade.grade(), grade.date());
    }
}
