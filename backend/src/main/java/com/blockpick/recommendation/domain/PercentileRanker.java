package com.blockpick.recommendation.domain;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class PercentileRanker {

    private static final double MAX_PERCENTILE = 100.0;

    private PercentileRanker() {
    }

    public static Map<String, Double> rank(Map<String, Double> valuesByKey, boolean higherIsBetter) {
        List<Map.Entry<String, Double>> sorted = new ArrayList<>(valuesByKey.entrySet());
        sorted.sort(Map.Entry.comparingByValue());
        int size = sorted.size();
        Map<String, Double> percentiles = new HashMap<>();
        if (size == 0) {
            return percentiles;
        }

        int start = 0;
        while (start < size) {
            int end = findTieEnd(sorted, start);
            double averageIndex = (start + end) / 2.0;
            double percentile = size == 1 ? MAX_PERCENTILE : averageIndex / (size - 1) * MAX_PERCENTILE;
            double directed = higherIsBetter ? percentile : MAX_PERCENTILE - percentile;
            for (int index = start; index <= end; index++) {
                percentiles.put(sorted.get(index).getKey(), directed);
            }
            start = end + 1;
        }
        return percentiles;
    }

    private static int findTieEnd(List<Map.Entry<String, Double>> sorted, int start) {
        int end = start;
        double value = sorted.get(start).getValue();
        while (end + 1 < sorted.size() && sorted.get(end + 1).getValue() == value) {
            end++;
        }
        return end;
    }
}
