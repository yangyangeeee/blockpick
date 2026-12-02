package com.blockpick.space.controller;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.global.exception.ErrorResponse;
import com.blockpick.recommendation.domain.Budget;
import com.blockpick.space.dto.InquiryDraftRequest;
import com.blockpick.space.dto.InquiryDraftResponse;
import com.blockpick.space.dto.RealEstateAgentResponse;
import com.blockpick.space.dto.SpaceOverviewResponse;
import com.blockpick.space.service.InquiryDraftService;
import com.blockpick.space.service.SpaceService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "공간 구하기", description = "골목 임대 시세, 주변 부동산, 문의 메시지 초안")
@RestController
@RequestMapping("/api/alleys/{code}")
@RequiredArgsConstructor
@ApiResponse(responseCode = "404", description = "없는 골목 코드",
        content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                schema = @Schema(implementation = ErrorResponse.class)))
public class SpaceController {

    private final SpaceService spaceService;
    private final InquiryDraftService inquiryDraftService;

    @Operation(summary = "임대 시세와 예산 면적", description = "R-ONE 상권 1층 공실률·㎡당 임대료, 골목 최근 폐업 수, 예산으로 얻을 수 있는 면적")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @ApiResponse(responseCode = "503", description = "R-ONE 시세를 아직 받지 못함",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/space")
    public SpaceOverviewResponse overview(
            @Parameter(description = "골목 코드 7자리", example = "3110562") @PathVariable String code,
            @Parameter(description = "예산. 없으면 면적 추정 생략") @RequestParam(required = false) Budget budget,
            @Parameter(description = "폐업 수를 셀 업종. 없으면 전 업종")
            @RequestParam(required = false) BusinessCategory category) {
        return spaceService.overview(code, budget, category);
    }

    @Operation(summary = "주변 부동산", description = "카카오 로컬 API로 골목 중심 반경 500m 중개사무소를 가까운 순으로 최대 15곳")
    @ApiResponse(responseCode = "200", description = "조회 성공")
    @ApiResponse(responseCode = "502", description = "카카오 API 호출 실패",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "503", description = "카카오 REST 키가 설정되지 않음",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/agents")
    public List<RealEstateAgentResponse> agents(
            @Parameter(description = "골목 코드 7자리", example = "3110562") @PathVariable String code) {
        return spaceService.agents(code);
    }

    @Operation(summary = "문의 메시지 초안", description = "Claude가 부동산에 보낼 문의 문자를 작성. 실패하면 기본 문장(source=template)")
    @ApiResponse(responseCode = "200", description = "작성 완료")
    @PostMapping("/inquiry-draft")
    public InquiryDraftResponse inquiryDraft(
            @Parameter(description = "골목 코드 7자리", example = "3110562") @PathVariable String code,
            @Valid @RequestBody InquiryDraftRequest request) {
        return inquiryDraftService.draft(code, request);
    }
}
