package com.blockpick.alley.domain;

import java.util.Map;

public final class DistrictEnglishName {

    private static final String FALLBACK = "Seoul";

    private static final Map<String, String> BY_GU_CODE = Map.ofEntries(
            Map.entry("11110", "Jongno-gu"),
            Map.entry("11140", "Jung-gu"),
            Map.entry("11170", "Yongsan-gu"),
            Map.entry("11200", "Seongdong-gu"),
            Map.entry("11215", "Gwangjin-gu"),
            Map.entry("11230", "Dongdaemun-gu"),
            Map.entry("11260", "Jungnang-gu"),
            Map.entry("11290", "Seongbuk-gu"),
            Map.entry("11305", "Gangbuk-gu"),
            Map.entry("11320", "Dobong-gu"),
            Map.entry("11350", "Nowon-gu"),
            Map.entry("11380", "Eunpyeong-gu"),
            Map.entry("11410", "Seodaemun-gu"),
            Map.entry("11440", "Mapo-gu"),
            Map.entry("11470", "Yangcheon-gu"),
            Map.entry("11500", "Gangseo-gu"),
            Map.entry("11530", "Guro-gu"),
            Map.entry("11545", "Geumcheon-gu"),
            Map.entry("11560", "Yeongdeungpo-gu"),
            Map.entry("11590", "Dongjak-gu"),
            Map.entry("11620", "Gwanak-gu"),
            Map.entry("11650", "Seocho-gu"),
            Map.entry("11680", "Gangnam-gu"),
            Map.entry("11710", "Songpa-gu"),
            Map.entry("11740", "Gangdong-gu"));

    private DistrictEnglishName() {
    }

    public static String of(String guCode) {
        return BY_GU_CODE.getOrDefault(guCode, FALLBACK);
    }
}
