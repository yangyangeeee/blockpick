package com.blockpick.recommendation.service;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.springframework.stereotype.Component;

import com.blockpick.alley.domain.AlleyPopulation;
import com.blockpick.alley.domain.AlleyTransit;
import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.alley.repository.AlleyStoreStatRepository;
import com.blockpick.alley.repository.AlleyStoreSum;
import com.blockpick.alley.repository.AlleyTotal;
import com.blockpick.alley.repository.AlleyTransitRepository;
import com.blockpick.recommendation.domain.AlleyFacts;
import com.blockpick.recommendation.domain.AlleyIndicators;
import com.blockpick.recommendation.domain.Indicator;
import com.blockpick.recommendation.domain.OperationType;
import com.blockpick.recommendation.domain.ShrunkRate;
import com.blockpick.rent.domain.RentBasis;
import com.blockpick.rent.domain.RentEstimate;
import com.blockpick.rent.domain.RentTable;
import com.blockpick.rent.service.RentTableLoader;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AlleyIndicatorLoader {

    private static final int STABILITY_QUARTERS = 4;
    // 폐업률 보정에 더하는 가상 점포 수 (분기 점포 수 합 기준)
    private static final double STABILITY_PRIOR_WEIGHT = 20.0;
    private static final double PER_TEN_THOUSAND = 10_000.0;
    // 20·30대 비율이 중심, 개인 매장 비율은 골목 간 차이가 작아(평균 92%) 보조로만 씀
    private static final double YOUNG_RATIO_SHARE = 0.8;
    private static final double INDEPENDENT_STORE_SHARE = 0.2;

    private final AlleyPopulationRepository alleyPopulationRepository;
    private final AlleyStoreStatRepository alleyStoreStatRepository;
    private final AlleyTransitRepository alleyTransitRepository;
    private final RentTableLoader rentTableLoader;

    /** 한 번의 추천 계산에서 모든 골목이 같이 쓰는 조회 결과 */
    private record Sources(
            OperationType operationType,
            Map<String, Integer> lastYearTotals,
            Map<String, AlleyStoreSum> currentStores,
            Map<String, AlleyStoreSum> recentStores,
            Map<String, AlleyStoreSum> allStores,
            Map<String, AlleyTransit> transits,
            RentTable rentTable,
            double seoulCloseRate) {
    }

    public List<AlleyIndicators> load(Quarter base, BusinessCategory category, OperationType operationType) {
        List<AlleyStoreSum> recentStores = sumStores(recentQuarters(base), category);
        Sources sources = new Sources(
                operationType,
                alleyPopulationRepository.findTotalsInQuarter(base.sameQuarterLastYear().code()).stream()
                        .collect(Collectors.toMap(AlleyTotal::alleyCode, AlleyTotal::total)),
                byAlley(sumStores(List.of(base.code()), category)),
                byAlley(recentStores),
                byAlley(alleyStoreStatRepository.sumAllCategoriesByAlley(List.of(base.code()))),
                alleyTransitRepository.findAll().stream()
                        .collect(Collectors.toMap(AlleyTransit::getAlleyCode, Function.identity())),
                rentTableLoader.loadLatest(),
                closeRateOf(recentStores));

        return alleyPopulationRepository.findAllInQuarterWithAlley(base.code()).stream()
                .map(population -> toIndicators(population, sources))
                .toList();
    }

    private AlleyIndicators toIndicators(AlleyPopulation population, Sources sources) {
        String code = population.getAlley().getCode();
        double dailyAverage = population.dailyAverage();
        int weekendAverage = population.weekendDailyAverage();
        long storeCount = storeCountOf(sources.currentStores().get(code));
        AlleyTransit transit = sources.transits().get(code);
        RentEstimate rent = sources.rentTable().estimate(population.getAlley().getDongCode());

        Map<Indicator, Double> values = new EnumMap<>(Indicator.class);
        values.put(Indicator.FOOT_TRAFFIC,
                sources.operationType().isWeekendFocused() ? weekendAverage : dailyAverage);
        if (dailyAverage > 0) {
            values.put(Indicator.COMPETITION, storeCount / (dailyAverage / PER_TEN_THOUSAND));
        }
        AlleyStoreSum recent = sources.recentStores().get(code);
        if (recent != null && recent.storeCount() > 0) {
            values.put(Indicator.STABILITY, ShrunkRate.of(recent.closeCount(), recent.storeCount(),
                    sources.seoulCloseRate(), STABILITY_PRIOR_WEIGHT));
        }
        Integer lastYearTotal = sources.lastYearTotals().get(code);
        if (lastYearTotal != null && lastYearTotal > 0) {
            values.put(Indicator.GROWTH, (double) population.getTotal() / lastYearTotal - 1);
        }
        Double youth = youthOf(population, sources.allStores().get(code));
        if (youth != null) {
            values.put(Indicator.YOUTH, youth);
        }
        // 서울 평균으로 대신한 골목은 서로 같은 값이라 순위에 넣지 않고 중간값으로 둠
        if (rent != null && rent.basis() == RentBasis.REGION) {
            values.put(Indicator.RENT, rent.rentPerM2());
        }
        if (transit != null) {
            values.put(Indicator.ACCESSIBILITY, (double) transit.getNearestDistanceM());
        }

        AlleyFacts facts = new AlleyFacts(
                weekendAverage,
                Math.toIntExact(storeCount),
                rent == null ? null : rent.monthlyRentManWon(),
                rent == null ? null : rent.basis(),
                transit == null ? null : transit.getNearestStationName(),
                transit == null ? null : transit.getNearestDistanceM());
        return new AlleyIndicators(population.getAlley(), values, facts);
    }

    private double closeRateOf(List<AlleyStoreSum> stores) {
        long storeCount = stores.stream().mapToLong(AlleyStoreSum::storeCount).sum();
        long closeCount = stores.stream().mapToLong(AlleyStoreSum::closeCount).sum();
        return storeCount == 0 ? 0 : (double) closeCount / storeCount;
    }

    private Double youthOf(AlleyPopulation population, AlleyStoreSum stores) {
        Double youngRatio = population.youngRatio();
        if (youngRatio == null || stores == null || stores.storeCount() == 0) {
            return null;
        }
        double independentRatio = 1 - (double) stores.franchiseCount() / stores.storeCount();
        return YOUNG_RATIO_SHARE * youngRatio + INDEPENDENT_STORE_SHARE * independentRatio;
    }

    private List<AlleyStoreSum> sumStores(List<String> quarters, BusinessCategory category) {
        if (!category.hasStoreCategories()) {
            return alleyStoreStatRepository.sumAllCategoriesByAlley(quarters);
        }
        return alleyStoreStatRepository.sumByAlley(quarters, category.getStoreCategoryCodes());
    }

    private List<String> recentQuarters(Quarter base) {
        return IntStream.range(0, STABILITY_QUARTERS)
                .mapToObj(offset -> base.minusQuarters(offset).code())
                .toList();
    }

    private Map<String, AlleyStoreSum> byAlley(List<AlleyStoreSum> sums) {
        return sums.stream().collect(Collectors.toMap(AlleyStoreSum::alleyCode, Function.identity()));
    }

    private long storeCountOf(AlleyStoreSum sum) {
        return sum == null ? 0 : sum.storeCount();
    }
}
