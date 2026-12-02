package com.blockpick.explanation.domain;

import java.util.List;

public record ReasonRequest(List<String> conditions, List<ReasonAlley> alleys) {

    public record ReasonAlley(String alleyId, int rank, String name, int score, List<String> facts) {
    }
}
