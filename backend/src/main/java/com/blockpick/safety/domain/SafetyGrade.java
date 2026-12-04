package com.blockpick.safety.domain;

import java.time.LocalDate;

public record SafetyGrade(String field, String grade, LocalDate date) {

    public static SafetyGrade empty(String field) {
        return new SafetyGrade(field, null, null);
    }
}
