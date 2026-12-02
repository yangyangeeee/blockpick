package com.blockpick.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record UserSettingsDto(
        @Schema(description = "이벤트·혜택 알림 동의") boolean marketing,
        @Schema(description = "위치 정보 이용 동의") boolean location) {
}
