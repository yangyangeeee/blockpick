package com.blockpick.user.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.global.security.AuthenticatedUser;
import com.blockpick.global.security.SessionAuthenticator;
import com.blockpick.user.dto.AuthUserResponse;
import com.blockpick.user.dto.PasswordChangeRequest;
import com.blockpick.user.dto.ProfileResponse;
import com.blockpick.user.dto.ProfileUpdateRequest;
import com.blockpick.user.dto.UserSettingsDto;
import com.blockpick.user.service.AccountService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "마이", description = "로그인한 회원의 프로필·설정·탈퇴. 로그인하지 않았으면 401")
@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MeController {

    private final AccountService accountService;
    private final SessionAuthenticator sessionAuthenticator;

    @Operation(summary = "프로필")
    @GetMapping("/profile")
    public ProfileResponse profile(@AuthenticationPrincipal AuthenticatedUser user) {
        return accountService.getProfile(user.id());
    }

    @Operation(summary = "프로필 수정", description = "닉네임·관심 업종·창업 단계")
    @PutMapping("/profile")
    public AuthUserResponse updateProfile(@AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody ProfileUpdateRequest request) {
        return accountService.updateProfile(user.id(), request);
    }

    @Operation(summary = "비밀번호 변경")
    @ApiResponse(responseCode = "204", description = "변경 완료")
    @ApiResponse(responseCode = "400", description = "현재 비밀번호가 맞지 않거나 새 비밀번호가 8자 미만")
    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody PasswordChangeRequest request) {
        accountService.changePassword(user.id(), request);
    }

    @Operation(summary = "알림·개인정보 설정")
    @GetMapping("/settings")
    public UserSettingsDto settings(@AuthenticationPrincipal AuthenticatedUser user) {
        return accountService.getSettings(user.id());
    }

    @Operation(summary = "알림·개인정보 설정 변경")
    @PutMapping("/settings")
    public UserSettingsDto updateSettings(@AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody UserSettingsDto request) {
        return accountService.updateSettings(user.id(), request);
    }

    @Operation(summary = "회원 탈퇴", description = "저장한 골목은 함께 삭제, 추천 기록은 익명으로 남김. 세션도 끝냄")
    @ApiResponse(responseCode = "204", description = "탈퇴 완료")
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthenticatedUser user, HttpServletRequest request,
            HttpServletResponse response) {
        accountService.delete(user.id());
        sessionAuthenticator.logOut(request, response);
    }
}
