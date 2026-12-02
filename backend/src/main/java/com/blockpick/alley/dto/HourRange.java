package com.blockpick.alley.dto;

import com.blockpick.alley.domain.TimeSlot;

import io.swagger.v3.oas.annotations.media.Schema;

public record HourRange(
        @Schema(description = "시작 시각", example = "17")
        int start,
        @Schema(description = "끝 시각", example = "21")
        int end) {

    public static HourRange from(TimeSlot slot) {
        return new HourRange(slot.getStartHour(), slot.getEndHour());
    }
}
