package com.blockpick.recommendation.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.global.security.AuthenticatedUser;
import com.blockpick.recommendation.dto.ClaimRequest;
import com.blockpick.recommendation.dto.ClaimResponse;
import com.blockpick.recommendation.dto.RecommendationResponse;
import com.blockpick.recommendation.service.RecommendationHistoryService;
import com.blockpick.recommendation.service.RecommendationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "추천 기록", description = "로그인한 회원의 추천 기록. 로그인하지 않았으면 401")
@RestController
@RequestMapping("/api/me/recommendations")
@RequiredArgsConstructor
public class RecommendationHistoryController {

    private static final String DEFAULT_LIMIT = "50";

    private final RecommendationHistoryService historyService;
    private final RecommendationService recommendationService;

    @Operation(summary = "내 추천 기록", description = "최근 순, 최대 50개")
    @GetMapping
    public List<RecommendationResponse> list(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "가져올 개수 (1~50)", example = "1")
            @RequestParam(defaultValue = DEFAULT_LIMIT) int limit) {
        return historyService.list(user.id(), limit);
    }

    @Operation(summary = "추천 기록 전체 삭제")
    @ApiResponse(responseCode = "204", description = "삭제됨")
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAll(@AuthenticationPrincipal AuthenticatedUser user) {
        historyService.deleteAll(user.id());
    }

    @Operation(summary = "로그인 전 추천 가져오기", description = "비로그인 상태에서 받은 추천을 내 기록으로 복사. 회원 기록이나 없는 ID는 건너뜀")
    @PostMapping("/claim")
    public ClaimResponse claim(@AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody ClaimRequest request) {
        return new ClaimResponse(recommendationService.claimGuestRecommendations(user.id(), request.ids()));
    }
}
