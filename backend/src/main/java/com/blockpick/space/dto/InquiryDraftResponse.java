package com.blockpick.space.dto;

import io.swagger.v3.oas.annotations.media.Schema;

public record InquiryDraftResponse(
        @Schema(description = "문의 메시지")
        String message,
        @Schema(description = "ai(Claude가 작성) 또는 template(생성 실패 시 기본 문장)", example = "ai")
        String source) {
}
