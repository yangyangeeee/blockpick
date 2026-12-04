package com.blockpick.safety.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.global.exception.ErrorResponse;
import com.blockpick.safety.dto.AlleySafetyResponse;
import com.blockpick.safety.service.AlleySafetyService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@Tag(name = "골목", description = "골목(상권) 정보 조회")
@RestController
@RequestMapping("/api/alleys/{code}")
@RequiredArgsConstructor
public class SafetyController {

    private final AlleySafetyService alleySafetyService;

    @Operation(summary = "골목 안전 정보",
            description = "반경 안 전통시장의 공개 안전점검 등급과 안전대진단 결과. 외부 API가 실패한 시설은 error=true")
    @ApiResponse(responseCode = "200", description = "조회 성공 (외부 API 실패 포함)")
    @ApiResponse(responseCode = "404", description = "없는 골목 코드",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/safety")
    public AlleySafetyResponse getSafety(
            @Parameter(description = "골목 코드 7자리", example = "3110544") @PathVariable String code) {
        return alleySafetyService.getSafety(code);
    }
}
