package com.blockpick.safety.domain;

import java.time.LocalDate;
import java.util.List;

public record SafetyDiagnosis(LocalDate date, String status, List<String> findings) {
}
