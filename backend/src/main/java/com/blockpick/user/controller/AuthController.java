package com.blockpick.user.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.blockpick.global.exception.ErrorResponse;
import com.blockpick.global.security.AuthenticatedUser;
import com.blockpick.global.security.SessionAuthenticator;
import com.blockpick.user.dto.AuthUserResponse;
import com.blockpick.user.dto.EmailAvailabilityResponse;
import com.blockpick.user.dto.LoginRequest;
import com.blockpick.user.dto.NewPasswordRequest;
import com.blockpick.user.dto.PasswordResetRequest;
import com.blockpick.user.dto.ResetTokenResponse;
import com.blockpick.user.dto.SessionResponse;
import com.blockpick.user.dto.SignUpRequest;
import com.blockpick.user.service.AuthService;
import com.blockpick.user.service.PasswordResetService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "인증", description = "회원가입·로그인·비밀번호 재설정. 로그인 상태는 세션 쿠키로 유지")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;
    private final SessionAuthenticator sessionAuthenticator;

    @Operation(summary = "현재 로그인 상태", description = "앱을 열 때 로그인 상태를 되살리는 용도. 로그인하지 않았으면 user가 null")
    @GetMapping("/session")
    public SessionResponse session(@AuthenticationPrincipal AuthenticatedUser principal) {
        return new SessionResponse(authService.findUser(principal).orElse(null));
    }

    @Operation(summary = "이메일 중복 확인")
    @GetMapping("/email-availability")
    public EmailAvailabilityResponse checkEmail(
            @Parameter(example = "user@example.com") @RequestParam String email) {
        return new EmailAvailabilityResponse(authService.isEmailAvailable(email));
    }

    @Operation(summary = "회원가입", description = "가입과 동시에 로그인")
    @ApiResponse(responseCode = "201", description = "가입 완료")
    @ApiResponse(responseCode = "400", description = "입력값 오류 또는 필수 약관 미동의",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "409", description = "이미 가입한 이메일",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthUserResponse signUp(@Valid @RequestBody SignUpRequest request, HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {
        AuthenticatedUser user = authService.signUp(request);
        sessionAuthenticator.logIn(user, httpRequest, httpResponse);
        return authService.getUser(user.id());
    }

    @Operation(summary = "로그인")
    @ApiResponse(responseCode = "200", description = "로그인 성공. 세션 쿠키 발급")
    @ApiResponse(responseCode = "401", description = "이메일 또는 비밀번호가 맞지 않음",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "429", description = "10분 안에 같은 이메일 5번·같은 IP 20번 틀림",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @PostMapping("/login")
    public AuthUserResponse logIn(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {
        AuthenticatedUser user = authService.logIn(request, httpRequest.getRemoteAddr());
        sessionAuthenticator.logIn(user, httpRequest, httpResponse);
        return authService.getUser(user.id());
    }

    @Operation(summary = "비밀번호 재설정 링크 요청", description = "가입 여부를 알 수 없도록 항상 202. 개발 중에는 링크를 서버 로그에 출력")
    @ApiResponse(responseCode = "202", description = "요청 접수")
    @PostMapping("/password-reset")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void requestPasswordReset(@Valid @RequestBody PasswordResetRequest request) {
        passwordResetService.request(request.email());
    }

    @Operation(summary = "재설정 링크 확인", description = "링크가 유효하면 계정 이메일을 반환")
    @ApiResponse(responseCode = "200", description = "사용 가능한 링크")
    @ApiResponse(responseCode = "410", description = "만료됐거나 이미 쓴 링크",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @GetMapping("/password-reset/{token}")
    public ResetTokenResponse verifyResetToken(@PathVariable String token) {
        return new ResetTokenResponse(passwordResetService.verify(token));
    }

    @Operation(summary = "새 비밀번호 설정", description = "링크는 한 번만 쓸 수 있음")
    @ApiResponse(responseCode = "204", description = "변경 완료")
    @ApiResponse(responseCode = "410", description = "만료됐거나 이미 쓴 링크",
            content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE,
                    schema = @Schema(implementation = ErrorResponse.class)))
    @PostMapping("/password-reset/{token}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@PathVariable String token, @Valid @RequestBody NewPasswordRequest request) {
        passwordResetService.reset(token, request.password());
    }
}
