package com.blockpick.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record Agreements(
        @Schema(description = "서비스 이용약관 (필수)") boolean service,
        @Schema(description = "개인정보 수집 및 이용 (필수)") boolean privacy,
        @Schema(description = "만 14세 이상 (필수)") boolean age,
        @Schema(description = "위치 정보 이용 (선택)") boolean location,
        @Schema(description = "골목 소식·이벤트 알림 (선택)") boolean marketing) {

    public boolean requiredAgreed() {
        return service && privacy && age;
    }
}
