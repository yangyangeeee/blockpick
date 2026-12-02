package com.blockpick.rent.domain;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;

public final class RentTable {

    private static final List<String> CONFIDENCE_ORDER = List.of("상", "중", "하");

    private final String quarter;
    private final Map<Integer, DistrictRentStat> statsByRegion;
    private final Map<String, List<RoneRegionDong>> mappingsByDong;

    private RentTable(String quarter, Map<Integer, DistrictRentStat> statsByRegion,
            Map<String, List<RoneRegionDong>> mappingsByDong) {
        this.quarter = quarter;
        this.statsByRegion = statsByRegion;
        this.mappingsByDong = mappingsByDong;
    }

    public static RentTable of(String quarter, List<DistrictRentStat> stats, List<RoneRegionDong> mappings) {
        Map<Integer, DistrictRentStat> statsByRegion = stats.stream()
                .collect(Collectors.toMap(DistrictRentStat::getRoneRegionCode, Function.identity()));
        Map<String, List<RoneRegionDong>> mappingsByDong = mappings.stream()
                .collect(Collectors.groupingBy(RoneRegionDong::getDongCode));
        return new RentTable(quarter, statsByRegion, mappingsByDong);
    }

    public static RentTable empty() {
        return new RentTable(null, Map.of(), Map.of());
    }

    public RentEstimate estimate(String dongCode) {
        OptionalDouble regionRent = average(bestRegions(dongCode, this::hasRent), DistrictRentStat::getRentPerM2);
        if (regionRent.isPresent()) {
            return new RentEstimate(regionRent.getAsDouble(), RentBasis.REGION, quarter);
        }
        OptionalDouble seoulRent = average(List.of(RoneRegion.SEOUL_CODE), DistrictRentStat::getRentPerM2);
        return seoulRent.isPresent()
                ? new RentEstimate(seoulRent.getAsDouble(), RentBasis.SEOUL_AVERAGE, quarter)
                : null;
    }

    // 공간 화면용. 골목이 속한 R-ONE 상권(없으면 서울 전체)의 1층 공실률·임대료
    public Optional<RegionRentStats> regionStats(String dongCode) {
        List<Integer> regions = bestRegions(dongCode, statsByRegion::containsKey);
        RentBasis basis = RentBasis.REGION;
        if (regions.isEmpty()) {
            if (!statsByRegion.containsKey(RoneRegion.SEOUL_CODE)) {
                return Optional.empty();
            }
            regions = List.of(RoneRegion.SEOUL_CODE);
            basis = RentBasis.SEOUL_AVERAGE;
        }
        return Optional.of(new RegionRentStats(regions, basis, quarter,
                toNullable(average(regions, DistrictRentStat::getVacancyRate1f)),
                toNullable(average(regions, DistrictRentStat::getRentPerM2))));
    }

    // 한 행정동이 여러 상권에 걸치면 매핑 신뢰도(상>중>하)가 가장 높은 상권들만 씀
    private List<Integer> bestRegions(String dongCode, Predicate<Integer> usable) {
        List<RoneRegionDong> candidates = mappingsByDong.getOrDefault(dongCode, List.of()).stream()
                .filter(mapping -> usable.test(mapping.getRoneRegionCode()))
                .toList();
        int bestRank = candidates.stream()
                .mapToInt(mapping -> confidenceRank(mapping.getConfidence()))
                .min()
                .orElse(Integer.MAX_VALUE);
        return candidates.stream()
                .filter(mapping -> confidenceRank(mapping.getConfidence()) == bestRank)
                .map(RoneRegionDong::getRoneRegionCode)
                .toList();
    }

    private boolean hasRent(int regionCode) {
        DistrictRentStat stat = statsByRegion.get(regionCode);
        return stat != null && stat.getRentPerM2() != null;
    }

    private OptionalDouble average(List<Integer> regions, Function<DistrictRentStat, BigDecimal> value) {
        return regions.stream()
                .map(statsByRegion::get)
                .filter(Objects::nonNull)
                .map(value)
                .filter(Objects::nonNull)
                .mapToDouble(BigDecimal::doubleValue)
                .average();
    }

    private static Double toNullable(OptionalDouble value) {
        return value.isPresent() ? value.getAsDouble() : null;
    }

    private static int confidenceRank(String confidence) {
        int rank = CONFIDENCE_ORDER.indexOf(confidence);
        return rank < 0 ? CONFIDENCE_ORDER.size() : rank;
    }
}
