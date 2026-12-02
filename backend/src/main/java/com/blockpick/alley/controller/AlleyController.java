package com.blockpick.alley.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.alley.dto.AlleyDetailResponse;
import com.blockpick.alley.service.AlleyService;
import com.blockpick.global.exception.ErrorResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@Tag(name = "골목", description = "골목(상권) 정보 조회")
@RestController
@RequestMapping("/api/alleys")
@RequiredArgsConstructor
public class AlleyController {

    private final AlleyService alleyService;

    @Operation(summary = "골목 조회", description = "골목 기본 정보와 최신 분기 유동인구 요약")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @ApiResponse(responseCode = "404", description = "없는 골목 코드",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/{code}")
    public AlleyDetailResponse getAlley(
            @Parameter(description = "골목 코드 7자리", example = "3110562") @PathVariable String code) {
        return alleyService.getAlley(code);
    }
}
