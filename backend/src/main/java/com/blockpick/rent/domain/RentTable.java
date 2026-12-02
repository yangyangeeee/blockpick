package com.blockpick.rent.domain;

import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;
import java.util.stream.Collectors;

/**
 * 행정동 → 임대료 추정. 한 행정동이 여러 상권에 매핑되면 신뢰도가 가장 높은 상권들의 평균을 쓰고,
 * 매핑이 없거나 그 상권에 임대료 값이 없으면 서울 평균을 씀.
 */
public final class RentTable {

    private static final List<String> CONFIDENCE_ORDER = List.of("상", "중", "하");

    private final String quarter;
    private final Map<Integer, Double> rentByRegion;
    private final Map<String, List<RoneRegionDong>> mappingsByDong;

    private RentTable(String quarter, Map<Integer, Double> rentByRegion,
            Map<String, List<RoneRegionDong>> mappingsByDong) {
        this.quarter = quarter;
        this.rentByRegion = rentByRegion;
        this.mappingsByDong = mappingsByDong;
    }

    public static RentTable of(String quarter, List<DistrictRentStat> stats, List<RoneRegionDong> mappings) {
        Map<Integer, Double> rentByRegion = stats.stream()
                .filter(stat -> stat.getRentPerM2() != null)
                .collect(Collectors.toMap(DistrictRentStat::getRoneRegionCode,
                        stat -> stat.getRentPerM2().doubleValue()));
        Map<String, List<RoneRegionDong>> mappingsByDong = mappings.stream()
                .collect(Collectors.groupingBy(RoneRegionDong::getDongCode));
        return new RentTable(quarter, rentByRegion, mappingsByDong);
    }

    public static RentTable empty() {
        return new RentTable(null, Map.of(), Map.of());
    }

    /** 서울 평균 값도 없으면(시세 미수집) null */
    public RentEstimate estimate(String dongCode) {
        OptionalDouble regionRent = regionRent(dongCode);
        if (regionRent.isPresent()) {
            return new RentEstimate(regionRent.getAsDouble(), RentBasis.REGION, quarter);
        }
        Double seoulRent = rentByRegion.get(RoneRegion.SEOUL_CODE);
        return seoulRent == null ? null : new RentEstimate(seoulRent, RentBasis.SEOUL_AVERAGE, quarter);
    }

    private OptionalDouble regionRent(String dongCode) {
        List<RoneRegionDong> withRent = mappingsByDong.getOrDefault(dongCode, List.of()).stream()
                .filter(mapping -> rentByRegion.containsKey(mapping.getRoneRegionCode()))
                .toList();
        int bestRank = withRent.stream()
                .mapToInt(mapping -> confidenceRank(mapping.getConfidence()))
                .min()
                .orElse(Integer.MAX_VALUE);
        return withRent.stream()
                .filter(mapping -> confidenceRank(mapping.getConfidence()) == bestRank)
                .mapToDouble(mapping -> rentByRegion.get(mapping.getRoneRegionCode()))
                .average();
    }

    private static int confidenceRank(String confidence) {
        int rank = CONFIDENCE_ORDER.indexOf(confidence);
        return rank < 0 ? CONFIDENCE_ORDER.size() : rank;
    }
}
