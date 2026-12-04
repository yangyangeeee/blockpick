package com.blockpick.safety.client;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.blockpick.safety.domain.MarketInspection;
import com.blockpick.safety.domain.SafetyGrade;

import tools.jackson.databind.json.JsonMapper;

class SafetyInfoParserTest {

    private static final String MANGWON = """
            {"response":{"header":{"resultCode":"00","resultMsg":"NORMAL_CODE"},"body":{"numOfRows":0,"pageNo":0,"totalCount":0,"item":[
            {"category":"시설점검-전기","chck_start_ymd":"20251231","chck_end_ymd":"","chck_dtls_type":"전기","chck_inst_nm":"전기안전공사","chck_rslt_safe_grad":"B","chck_compt_ymd":"","chck_fllw_managt":"","chck_rslt_cn":""},
            {"category":"시설점검-소방","chck_start_ymd":"20251110","chck_end_ymd":"","chck_dtls_type":"소방","chck_inst_nm":"홍길동","chck_rslt_safe_grad":"B","chck_compt_ymd":"","chck_fllw_managt":"","chck_rslt_cn":""},
            {"category":"시설점검-가스","chck_start_ymd":"20251110","chck_end_ymd":"","chck_dtls_type":"가스","chck_inst_nm":"홍길순","chck_rslt_safe_grad":"B","chck_compt_ymd":"","chck_fllw_managt":"","chck_rslt_cn":""},
            {"category":"건축","chck_start_ymd":"","chck_end_ymd":"","chck_dtls_type":"","chck_inst_nm":"","chck_rslt_safe_grad":"","chck_compt_ymd":"","chck_fllw_managt":"","chck_rslt_cn":""},
            {"category":"전기","chck_start_ymd":"","chck_end_ymd":"","chck_dtls_type":"","chck_inst_nm":"","chck_rslt_safe_grad":"","chck_compt_ymd":"","chck_fllw_managt":"","chck_rslt_cn":""},
            {"category":"승강기","chck_start_ymd":"","chck_end_ymd":"","chck_dtls_type":"","chck_inst_nm":"","chck_rslt_safe_grad":"","chck_compt_ymd":"","chck_fllw_managt":"","chck_rslt_cn":""},
            {"category":"안전대진단","chck_start_ymd":"20250513","chck_end_ymd":"20250513","chck_dtls_type":"자체점검","chck_inst_nm":"국토교통부","chck_rslt_safe_grad":"차년도 이후 조치예정","chck_compt_ymd":"","chck_fllw_managt":"총 3건\\r\\n1. 철골보 처짐\\r\\n2. 철골부재(기둥, 후레싱 등) 부식\\r\\n3. 지붕 물받이(거터) 물고임","chck_rslt_cn":""}
            ]}}}
            """;

    private final SafetyInfoParser parser = new SafetyInfoParser(JsonMapper.builder().build());

    @Test
    @DisplayName("시설점검 행에서 전기·소방·가스 등급과 점검일을 읽고, 값이 없는 건축은 null")
    void grades() {
        MarketInspection inspection = parser.parse(MANGWON);

        assertThat(inspection.grades()).containsExactly(
                new SafetyGrade("전기", "B", LocalDate.of(2025, 12, 31)),
                new SafetyGrade("소방", "B", LocalDate.of(2025, 11, 10)),
                new SafetyGrade("가스", "B", LocalDate.of(2025, 11, 10)),
                SafetyGrade.empty("건축"));
    }

    @Test
    @DisplayName("안전대진단 지적 사항에서 '총 N건' 줄과 앞 번호를 지움")
    void diagnosis() {
        MarketInspection inspection = parser.parse(MANGWON);

        assertThat(inspection.diagnosis().date()).isEqualTo(LocalDate.of(2025, 5, 13));
        assertThat(inspection.diagnosis().status()).isEqualTo("차년도 이후 조치예정");
        assertThat(inspection.diagnosis().findings())
                .containsExactly("철골보 처짐", "철골부재(기둥, 후레싱 등) 부식", "지붕 물받이(거터) 물고임");
    }

    @Test
    @DisplayName("점검 기관명(개인 이름일 수 있음)은 결과 어디에도 남지 않음")
    void dropsInspectorName() {
        assertThat(parser.parse(MANGWON).toString()).doesNotContain("홍길동", "홍길순", "전기안전공사");
    }

    @Test
    @DisplayName("item이 객체 하나이거나 없으면 그대로 읽고, 없는 분야는 모두 null")
    void singleOrMissingItem() {
        String single = """
                {"response":{"header":{"resultCode":"00"},"body":{"item":
                  {"category":"시설점검-소방","chck_start_ymd":"20240101","chck_rslt_safe_grad":"A"}}}}
                """;
        String missing = """
                {"response":{"header":{"resultCode":"00"},"body":{"totalCount":0}}}
                """;

        assertThat(parser.parse(single).grades()).contains(new SafetyGrade("소방", "A", LocalDate.of(2024, 1, 1)));
        assertThat(parser.parse(missing).grades()).allMatch(grade -> grade.grade() == null);
        assertThat(parser.parse(missing).diagnosis()).isNull();
    }

    @Test
    @DisplayName("키 오류 등 XML 응답이나 실패 코드는 예외")
    void failures() {
        assertThatThrownBy(() -> parser.parse("<OpenAPI_ServiceResponse>SERVICE_KEY_IS_NOT_REGISTERED_ERROR"))
                .isInstanceOf(SafetyApiException.class);
        assertThatThrownBy(() -> parser.parse("{\"response\":{\"header\":{\"resultCode\":\"30\"}}}"))
                .isInstanceOf(SafetyApiException.class);
    }
}
