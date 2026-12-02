package com.blockpick.rent.client;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class RoneRowTest {

    @Test
    @DisplayName("R-ONE 분기 표기 YYYYQQ를 서비스 분기 코드 YYYYQ로 바꿈")
    void quarterCode() {
        assertThat(RoneRow.quarterCodeOf("202603")).isEqualTo("20263");
        assertThat(RoneRow.quarterCodeOf("202501")).isEqualTo("20251");
    }
}
