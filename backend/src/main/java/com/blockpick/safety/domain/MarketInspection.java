package com.blockpick.safety.domain;

import java.util.List;

public record MarketInspection(List<SafetyGrade> grades, SafetyDiagnosis diagnosis) {
}
