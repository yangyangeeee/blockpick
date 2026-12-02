package com.blockpick.user.service;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.global.exception.BadRequestException;
import com.blockpick.global.exception.ConflictException;
import com.blockpick.global.exception.TooManyRequestsException;
import com.blockpick.global.exception.UnauthorizedException;
import com.blockpick.global.security.AuthenticatedUser;
import com.blockpick.global.security.LoginAttemptLimiter;
import com.blockpick.user.domain.User;
import com.blockpick.user.dto.AuthUserResponse;
import com.blockpick.user.dto.LoginRequest;
import com.blockpick.user.dto.SignUpRequest;
import com.blockpick.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {

    static final String EMAIL_TAKEN_MESSAGE = "이미 가입한 이메일이에요";
    static final String TERMS_REQUIRED_MESSAGE = "필수 약관에 동의해 주세요";
    static final String LOGIN_FAILED_MESSAGE = "이메일 또는 비밀번호가 맞지 않아요";
    static final String TOO_MANY_ATTEMPTS_MESSAGE = "로그인 시도가 너무 많아요. 10분 뒤에 다시 시도해 주세요";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final LoginAttemptLimiter loginAttemptLimiter;

    public boolean isEmailAvailable(String email) {
        return !userRepository.existsByEmail(EmailNormalizer.normalize(email));
    }

    @Transactional
    public AuthenticatedUser signUp(SignUpRequest request) {
        if (!request.agreements().requiredAgreed()) {
            throw new BadRequestException(TERMS_REQUIRED_MESSAGE);
        }
        String email = EmailNormalizer.normalize(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException(EMAIL_TAKEN_MESSAGE);
        }
        User user = User.signUp(email, passwordEncoder.encode(request.password()), request.nickname().trim(),
                request.agreements().marketing(), request.agreements().location(), LocalDateTime.now());
        try {
            userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException exception) {
            throw new ConflictException(EMAIL_TAKEN_MESSAGE);
        }
        return new AuthenticatedUser(user.getId(), user.getEmail(), null);
    }

    public AuthenticatedUser logIn(LoginRequest request, String clientIp) {
        String email = EmailNormalizer.normalize(request.email());
        if (loginAttemptLimiter.isBlocked(email, clientIp)) {
            throw new TooManyRequestsException(TOO_MANY_ATTEMPTS_MESSAGE);
        }
        try {
            AuthenticatedUser user = (AuthenticatedUser) authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(email, request.password()))
                    .getPrincipal();
            loginAttemptLimiter.recordSuccess(email);
            return user;
        } catch (AuthenticationException exception) {
            loginAttemptLimiter.recordFailure(email, clientIp);
            throw new UnauthorizedException(LOGIN_FAILED_MESSAGE);
        }
    }

    public Optional<AuthUserResponse> findUser(AuthenticatedUser principal) {
        if (principal == null) {
            return Optional.empty();
        }
        return userRepository.findById(principal.id()).map(AuthUserResponse::of);
    }

    public AuthUserResponse getUser(Long userId) {
        return userRepository.findById(userId)
                .map(AuthUserResponse::of)
                .orElseThrow(() -> new UnauthorizedException(AccountService.ACCOUNT_GONE_MESSAGE));
    }
}
