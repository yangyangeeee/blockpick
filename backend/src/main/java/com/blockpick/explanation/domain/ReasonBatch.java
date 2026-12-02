package com.blockpick.explanation.domain;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonPropertyDescription;

public record ReasonBatch(
        @JsonPropertyDescription("입력으로 받은 골목마다 하나씩, 같은 alleyId로")
        List<AlleyReason> alleys) {

    public record AlleyReason(
            @JsonPropertyDescription("입력의 alleyId 그대로")
            String alleyId,
            @JsonPropertyDescription("추천 이유 2문장")
            String reason,
            @JsonPropertyDescription("창업 전에 확인할 점 1문장")
            String caution) {
    }
}
