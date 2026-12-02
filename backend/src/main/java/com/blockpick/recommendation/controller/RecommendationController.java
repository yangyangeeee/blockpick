package com.blockpick.recommendation.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.global.exception.ErrorResponse;
import com.blockpick.global.security.AuthenticatedUser;
import com.blockpick.recommendation.dto.CreateRecommendationResponse;
import com.blockpick.recommendation.dto.RecommendationRequest;
import com.blockpick.recommendation.dto.RecommendationResponse;
import com.blockpick.recommendation.service.RecommendationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "추천", description = "조건에 맞는 골목 추천")
@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    @Operation(summary = "추천 생성", description = "조건으로 골목 점수를 계산해 상위 3곳을 저장하고 ID를 반환. 로그인했으면 내 기록에 저장. 같은 조건이면 기존 결과를 복사해 재사용")
    @ApiResponse(responseCode = "201", description = "생성 (또는 기존 결과 재사용)")
    @ApiResponse(responseCode = "400", description = "조건 값이 비었거나 올바르지 않음",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CreateRecommendationResponse create(@AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody RecommendationRequest request) {
        return recommendationService.create(request, idOf(user));
    }

    @Operation(summary = "추천 조회", description = "저장된 추천 결과와 골목별 점수·근거")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @ApiResponse(responseCode = "404", description = "없는 추천 ID 또는 다른 회원의 기록",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/{id}")
    public RecommendationResponse get(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "추천 ID", example = "1") @PathVariable String id) {
        return recommendationService.get(id, idOf(user));
    }

    @Operation(summary = "AI 설명 다시 만들기", description = "설명 생성에 실패해 비어 있는 추천 이유를 다시 만들고 추천 결과를 반환. 이미 있으면 그대로 반환")
    @ApiResponse(responseCode = "200", description = "설명이 채워진 추천 결과")
    @ApiResponse(responseCode = "404", description = "없는 추천 ID",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "503", description = "LLM을 쓸 수 없거나 생성에 실패함",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @PostMapping("/{id}/reasons")
    public RecommendationResponse regenerateReasons(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "추천 ID", example = "1") @PathVariable String id) {
        return recommendationService.regenerateReasons(id, idOf(user));
    }

    private Long idOf(AuthenticatedUser user) {
        return user == null ? null : user.id();
    }
}
