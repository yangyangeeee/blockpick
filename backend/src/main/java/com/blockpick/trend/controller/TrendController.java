package com.blockpick.trend.controller;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.global.exception.ErrorResponse;
import com.blockpick.trend.domain.SearchSort;
import com.blockpick.trend.dto.AlleySearchResponse;
import com.blockpick.trend.dto.PopularAlleysResponse;
import com.blockpick.trend.dto.RankingResponse;
import com.blockpick.trend.dto.TrendingAlleysResponse;
import com.blockpick.trend.service.TrendService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@Tag(name = "골목 순위·검색", description = "분기마다 미리 계산한 골목 순위와 이름 검색")
@RestController
@RequestMapping("/api/alleys")
@RequiredArgsConstructor
@ApiResponse(responseCode = "503", description = "순위를 아직 계산하지 않음 (서버 시작 직후)",
        content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                schema = @Schema(implementation = ErrorResponse.class)))
public class TrendController {

    private static final String CATEGORY_DESCRIPTION = "업종. 없으면 전 업종 기준";

    private final TrendService trendService;

    @Operation(summary = "뜨는 골목", description = "홈 화면. 전 업종 기준 서울 상위 5곳")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/trending")
    public TrendingAlleysResponse trending() {
        return trendService.trending();
    }

    @Operation(summary = "골목 순위", description = "업종·자치구별 상위 50곳과 직전 분기 대비 순위 변동")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @ApiResponse(responseCode = "400", description = "category 값이 올바르지 않음",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "404", description = "없는 자치구 코드",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/ranking")
    public RankingResponse ranking(
            @Parameter(description = CATEGORY_DESCRIPTION) @RequestParam(required = false) BusinessCategory category,
            @Parameter(description = "자치구 코드 5자리. 없으면 서울 전체", example = "11440")
            @RequestParam(required = false) String district) {
        return trendService.ranking(category, district);
    }

    @Operation(summary = "유동인구 많은 골목", description = "검색 시작 화면. 유동인구 상위 5곳과 직전 분기 대비 순위 변동")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @GetMapping("/popular")
    public PopularAlleysResponse popular() {
        return trendService.popular();
    }

    @Operation(summary = "골목 검색", description = "골목 이름·행정동·자치구로 검색. 공백은 무시하고 최대 20곳")
    @ApiResponse(responseCode = "200", description = "조회 성공. 검색어가 비어 있으면 빈 배열")
    @ApiResponse(responseCode = "400", description = "category·sort 값이 올바르지 않음",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/search")
    public AlleySearchResponse search(
            @Parameter(description = "검색어", example = "연남") @RequestParam(defaultValue = "") String q,
            @Parameter(description = CATEGORY_DESCRIPTION) @RequestParam(required = false) BusinessCategory category,
            @Parameter(description = "정렬. 기본 FIT(순위 점수순)")
            @RequestParam(defaultValue = "FIT") SearchSort sort) {
        return trendService.search(q, category, sort);
    }
}
