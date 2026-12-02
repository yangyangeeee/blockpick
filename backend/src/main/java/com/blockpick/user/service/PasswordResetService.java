package com.blockpick.user.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriComponentsBuilder;

import com.blockpick.global.crypto.Sha256;
import com.blockpick.global.exception.GoneException;
import com.blockpick.user.domain.PasswordResetToken;
import com.blockpick.user.domain.User;
import com.blockpick.user.repository.PasswordResetTokenRepository;
import com.blockpick.user.repository.UserRepository;

@Service
@Transactional(readOnly = true)
public class PasswordResetService {

    static final String LINK_EXPIRED_MESSAGE = "재설정 링크가 만료됐어요. 다시 요청해 주세요";
    private static final int TOKEN_BYTES = 32;
    private static final String RESET_PATH = "/reset-password";
    private static final String TOKEN_PARAM = "token";

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final ResetLinkSender resetLinkSender;
    private final String frontendUrl;
    private final SecureRandom random = new SecureRandom();

    public PasswordResetService(UserRepository userRepository, PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder, ResetLinkSender resetLinkSender,
            @Value("${blockpick.frontend-url}") String frontendUrl) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.resetLinkSender = resetLinkSender;
        this.frontendUrl = frontendUrl;
    }

    @Transactional
    public void request(String email) {
        userRepository.findByEmail(EmailNormalizer.normalize(email)).ifPresent(this::issue);
    }

    public String verify(String token) {
        return userRepository.findById(findUsable(token).getUserId())
                .map(User::getEmail)
                .orElseThrow(() -> new GoneException(LINK_EXPIRED_MESSAGE));
    }

    @Transactional
    public void reset(String token, String newPassword) {
        PasswordResetToken resetToken = findUsable(token);
        User user = userRepository.findById(resetToken.getUserId())
                .orElseThrow(() -> new GoneException(LINK_EXPIRED_MESSAGE));
        user.changePassword(passwordEncoder.encode(newPassword));
        resetToken.markUsed(LocalDateTime.now());
    }

    private void issue(User user) {
        tokenRepository.deleteAllByUserId(user.getId());
        String token = newToken();
        tokenRepository.save(PasswordResetToken.issue(Sha256.hex(token), user.getId(), LocalDateTime.now()));
        resetLinkSender.send(user.getEmail(), linkOf(token));
    }

    private PasswordResetToken findUsable(String token) {
        return tokenRepository.findById(Sha256.hex(token == null ? "" : token))
                .filter(resetToken -> resetToken.isUsable(LocalDateTime.now()))
                .orElseThrow(() -> new GoneException(LINK_EXPIRED_MESSAGE));
    }

    private String newToken() {
        byte[] bytes = new byte[TOKEN_BYTES];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String linkOf(String token) {
        return UriComponentsBuilder.fromUriString(frontendUrl)
                .path(RESET_PATH)
                .queryParam(TOKEN_PARAM, token)
                .toUriString();
    }
}
