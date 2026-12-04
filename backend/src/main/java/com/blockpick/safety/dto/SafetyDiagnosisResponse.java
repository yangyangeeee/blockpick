package com.blockpick.safety.dto;

import java.time.LocalDate;
import java.util.List;

import com.blockpick.safety.domain.SafetyDiagnosis;

import io.swagger.v3.oas.annotations.media.Schema;

public record SafetyDiagnosisResponse(
        @Schema(example = "2025-05-13")
        LocalDate date,
        @Schema(description = "조치 상태", example = "차년도 이후 조치예정")
        String status,
        @Schema(description = "지적 사항", example = "[\"철골보 처짐\"]")
        List<String> findings) {

    public static SafetyDiagnosisResponse from(SafetyDiagnosis diagnosis) {
        if (diagnosis == null) {
            return null;
        }
        return new SafetyDiagnosisResponse(diagnosis.date(), diagnosis.status(), diagnosis.findings());
    }
}
