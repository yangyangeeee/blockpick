package com.blockpick.safety.client;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

import com.blockpick.safety.domain.MarketInspection;
import com.blockpick.safety.domain.SafetyDiagnosis;
import com.blockpick.safety.domain.SafetyGrade;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
public class SafetyInfoParser {

    public static final List<String> GRADE_FIELDS = List.of("전기", "소방", "가스", "건축");

    private static final String SUCCESS_CODE = "00";
    private static final String INSPECTION_PREFIX = "시설점검-";
    private static final String DIAGNOSIS_CATEGORY = "안전대진단";
    private static final DateTimeFormatter YMD = DateTimeFormatter.BASIC_ISO_DATE;
    private static final Pattern LINE_BREAK = Pattern.compile("\\r?\\n");
    private static final Pattern TOTAL_LINE = Pattern.compile("^총\\s*\\d+\\s*건$");
    private static final Pattern NUMBER_PREFIX = Pattern.compile("^\\d+[.)]\\s*");

    private final JsonMapper jsonMapper;

    public SafetyInfoParser(JsonMapper jsonMapper) {
        this.jsonMapper = jsonMapper;
    }

    public MarketInspection parse(String body) {
        List<InspectionRow> rows = readRows(body);
        List<SafetyGrade> grades = GRADE_FIELDS.stream().map(field -> gradeOf(rows, field)).toList();
        return new MarketInspection(grades, diagnosisOf(rows).orElse(null));
    }

    private List<InspectionRow> readRows(String body) {
        if (body == null || !body.stripLeading().startsWith("{")) {
            throw new SafetyApiException("안전정보 응답이 JSON이 아님");
        }
        JsonNode response = jsonMapper.readTree(body).path("response");
        String code = response.path("header").path("resultCode").asString("");
        if (!SUCCESS_CODE.equals(code)) {
            throw new SafetyApiException("안전정보 조회 실패: " + code);
        }
        JsonNode items = response.path("body").path("item");
        List<InspectionRow> rows = new ArrayList<>();
        if (items.isObject()) {
            rows.add(toRow(items));
        } else if (items.isArray()) {
            items.forEach(item -> rows.add(toRow(item)));
        }
        return rows;
    }

    private InspectionRow toRow(JsonNode item) {
        return new InspectionRow(
                text(item, "category"),
                parseDate(text(item, "chck_start_ymd")),
                text(item, "chck_rslt_safe_grad"),
                text(item, "chck_fllw_managt"));
    }

    private SafetyGrade gradeOf(List<InspectionRow> rows, String field) {
        return rows.stream()
                .filter(row -> row.category().equals(INSPECTION_PREFIX + field))
                .filter(row -> !row.result().isBlank())
                .max(Comparator.comparing(InspectionRow::date, Comparator.nullsFirst(Comparator.naturalOrder())))
                .map(row -> new SafetyGrade(field, row.result(), row.date()))
                .orElseGet(() -> SafetyGrade.empty(field));
    }

    private Optional<SafetyDiagnosis> diagnosisOf(List<InspectionRow> rows) {
        return rows.stream()
                .filter(row -> row.category().equals(DIAGNOSIS_CATEGORY))
                .filter(row -> row.date() != null)
                .max(Comparator.comparing(InspectionRow::date))
                .map(row -> new SafetyDiagnosis(row.date(), blankToNull(row.result()), findingsOf(row.followUp())));
    }

    static List<String> findingsOf(String followUp) {
        return Arrays.stream(LINE_BREAK.split(followUp))
                .map(String::strip)
                .filter(line -> !line.isEmpty())
                .filter(line -> !TOTAL_LINE.matcher(line).matches())
                .map(line -> NUMBER_PREFIX.matcher(line).replaceFirst(""))
                .toList();
    }

    private static LocalDate parseDate(String ymd) {
        if (ymd.isBlank()) {
            return null;
        }
        try {
            return LocalDate.parse(ymd, YMD);
        } catch (DateTimeParseException exception) {
            return null;
        }
    }

    private static String text(JsonNode item, String field) {
        return item.path(field).asString("").strip();
    }

    private static String blankToNull(String value) {
        return value.isBlank() ? null : value;
    }

    private record InspectionRow(String category, LocalDate date, String result, String followUp) {
    }
}
