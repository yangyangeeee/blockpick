package com.blockpick.user.service;

import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
public class LoggingResetLinkSender implements ResetLinkSender {

    @Override
    public void send(String email, String link) {
        log.info("[비밀번호 재설정] {} → {}", email, link);
    }
}
