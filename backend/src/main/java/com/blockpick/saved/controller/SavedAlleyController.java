package com.blockpick.saved.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.global.exception.ErrorResponse;
import com.blockpick.global.security.AuthenticatedUser;
import com.blockpick.saved.dto.SaveAlleyRequest;
import com.blockpick.saved.dto.SavedAlleyResponse;
import com.blockpick.saved.service.SavedAlleyService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "저장한 골목", description = "로그인한 회원의 저장 목록. 로그인하지 않았으면 401")
@RestController
@RequestMapping("/api/me/saved-alleys")
@RequiredArgsConstructor
public class SavedAlleyController {

    private final SavedAlleyService savedAlleyService;

    @Operation(summary = "저장한 골목 목록", description = "최근 저장 순. 분기 순위 점수 변화(scoreChange) 포함")
    @GetMapping
    public List<SavedAlleyResponse> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return savedAlleyService.list(user.id());
    }

    @Operation(summary = "골목 저장", description = "이미 저장했으면 점수만 갱신")
    @ApiResponse(responseCode = "200", description = "저장됨")
    @ApiResponse(responseCode = "404", description = "없는 골목 코드",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @PutMapping("/{alleyCode}")
    public SavedAlleyResponse save(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "골목 코드 7자리", example = "3110562") @PathVariable String alleyCode,
            @Valid @RequestBody SaveAlleyRequest request) {
        return savedAlleyService.save(user.id(), alleyCode, request);
    }

    @Operation(summary = "저장 취소", description = "저장하지 않은 골목이어도 204")
    @ApiResponse(responseCode = "204", description = "삭제됨")
    @DeleteMapping("/{alleyCode}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal AuthenticatedUser user,
            @Parameter(description = "골목 코드 7자리", example = "3110562") @PathVariable String alleyCode) {
        savedAlleyService.remove(user.id(), alleyCode);
    }
}
