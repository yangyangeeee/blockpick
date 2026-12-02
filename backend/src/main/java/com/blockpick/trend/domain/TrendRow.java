package com.blockpick.trend.domain;

import java.math.BigDecimal;

public record TrendRow(String alleyCode, int trendRank, BigDecimal score, String scoreDetail) {
}
