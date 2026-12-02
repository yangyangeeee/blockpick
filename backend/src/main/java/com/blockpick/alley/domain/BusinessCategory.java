package com.blockpick.alley.domain;

import java.util.List;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum BusinessCategory {
    CAFE(List.of("CS100010", "CS100005")),
    FOOD(List.of("CS100001", "CS100002", "CS100003", "CS100004",
            "CS100006", "CS100007", "CS100008", "CS100009")),
    FASHION(List.of("CS300011", "CS300012", "CS300013", "CS300014", "CS300015", "CS300017")),
    BEAUTY(List.of("CS200028", "CS200029", "CS200030", "CS300022")),
    CRAFT(List.of("CS300021", "CS300026", "CS300027", "CS300028", "CS300041")),
    ETC(List.of());

    private final List<String> storeCategoryCodes;

    public boolean hasStoreCategories() {
        return !storeCategoryCodes.isEmpty();
    }
}
