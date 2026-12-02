package com.blockpick.user.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.global.exception.BadRequestException;
import com.blockpick.global.exception.UnauthorizedException;
import com.blockpick.recommendation.repository.RecommendationRepository;
import com.blockpick.user.domain.User;
import com.blockpick.user.dto.AuthUserResponse;
import com.blockpick.user.dto.PasswordChangeRequest;
import com.blockpick.user.dto.ProfileResponse;
import com.blockpick.user.dto.ProfileUpdateRequest;
import com.blockpick.user.dto.UserSettingsDto;
import com.blockpick.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AccountService {

    static final String ACCOUNT_GONE_MESSAGE = "로그인 정보가 만료됐어요. 다시 로그인해 주세요";
    static final String WRONG_PASSWORD_MESSAGE = "현재 비밀번호가 맞지 않아요";
    private static final long NO_INQUIRIES_YET = 0;

    private final UserRepository userRepository;
    private final RecommendationRepository recommendationRepository;
    private final PasswordEncoder passwordEncoder;

    public ProfileResponse getProfile(Long userId) {
        User user = find(userId);
        return new ProfileResponse(user.getStartupStage(), user.getPreferredCategory(),
                recommendationRepository.countByUserId(userId), NO_INQUIRIES_YET);
    }

    @Transactional
    public AuthUserResponse updateProfile(Long userId, ProfileUpdateRequest request) {
        User user = find(userId);
        user.updateProfile(request.nickname().trim(), request.category(), request.stage());
        return AuthUserResponse.of(user);
    }

    @Transactional
    public void changePassword(Long userId, PasswordChangeRequest request) {
        User user = find(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException(WRONG_PASSWORD_MESSAGE);
        }
        user.changePassword(passwordEncoder.encode(request.newPassword()));
    }

    public UserSettingsDto getSettings(Long userId) {
        User user = find(userId);
        return new UserSettingsDto(user.isMarketingAgreed(), user.isLocationAgreed());
    }

    @Transactional
    public UserSettingsDto updateSettings(Long userId, UserSettingsDto request) {
        User user = find(userId);
        user.updateSettings(request.marketing(), request.location());
        return request;
    }

    @Transactional
    public void delete(Long userId) {
        userRepository.delete(find(userId));
    }

    private User find(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException(ACCOUNT_GONE_MESSAGE));
    }
}
