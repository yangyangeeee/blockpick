package com.blockpick.rent.client;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** 한국부동산원 R-ONE 오픈API 통계표 데이터 조회 */
@Component
public class RoneClient {

    private static final String DATA_PATH = "/SttsApiTblData.do";
    private static final String ROOT = "SttsApiTblData";
    private static final String SUCCESS_CODE = "INFO-000";
    private static final String QUARTERLY = "QY";
    private static final int PAGE_SIZE = 1000;

    private final RestClient restClient;
    private final RoneProperties properties;
    private final JsonMapper jsonMapper;

    public RoneClient(RoneProperties properties, JsonMapper jsonMapper) {
        this.restClient = RestClient.builder().baseUrl(properties.baseUrl()).build();
        this.properties = properties;
        this.jsonMapper = jsonMapper;
    }

    public List<RoneRow> fetchQuarterly(String tableId) {
        List<RoneRow> rows = new ArrayList<>();
        int page = 1;
        int total;
        do {
            JsonNode root = jsonMapper.readTree(requestPage(tableId, page)).path(ROOT);
            total = readTotal(root, tableId);
            root.path(1).path("row").forEach(row -> rows.add(toRow(row)));
            page++;
        } while (rows.size() < total);
        return rows;
    }

    private String requestPage(String tableId, int page) {
        return restClient.get()
                .uri(uri -> uri.path(DATA_PATH)
                        .queryParam("KEY", properties.apiKey())
                        .queryParam("Type", "json")
                        .queryParam("STATBL_ID", tableId)
                        .queryParam("DTACYCLE_CD", QUARTERLY)
                        .queryParam("pIndex", page)
                        .queryParam("pSize", PAGE_SIZE)
                        .build())
                .retrieve()
                .body(String.class);
    }

    // 오류여도 HTTP 200이고 head.RESULT.CODE로 구분함
    private int readTotal(JsonNode root, String tableId) {
        JsonNode head = root.path(0).path("head");
        String code = head.path(1).path("RESULT").path("CODE").asString("");
        if (!SUCCESS_CODE.equals(code)) {
            throw new IllegalStateException("R-ONE 조회 실패 " + tableId + ": " + code);
        }
        return head.path(0).path("list_total_count").asInt();
    }

    private RoneRow toRow(JsonNode row) {
        return new RoneRow(row.path("CLS_ID").asInt(), row.path("WRTTIME_IDTFR_ID").asString(),
                row.path("DTA_VAL").asDouble());
    }
}
