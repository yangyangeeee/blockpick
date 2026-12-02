package com.blockpick.recommendation.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum OperationType {
    POPUP(0.5, true),
    TEMPORARY(1.0, false),
    PERMANENT(1.5, false);

    private final double stabilityMultiplier;
    private final boolean weekendFocused;
}
