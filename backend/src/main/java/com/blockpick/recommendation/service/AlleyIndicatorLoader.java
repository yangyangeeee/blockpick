package com.blockpick.recommendation.service;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import org.springframework.stereotype.Component;

import com.blockpick.alley.domain.AlleyPopulation;
import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.alley.repository.AlleyStoreStatRepository;
import com.blockpick.alley.repository.AlleyStoreSum;
import com.blockpick.alley.repository.AlleyTotal;
import com.blockpick.recommendation.domain.AlleyIndicators;
import com.blockpick.recommendation.domain.Indicator;
import com.blockpick.recommendation.domain.OperationType;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AlleyIndicatorLoader {

    private static final int STABILITY_QUARTERS = 4;
    private static final double PER_TEN_THOUSAND = 10_000.0;
    // 20·30대 비율이 중심, 개인 매장 비율은 골목 간 차이가 작아(평균 92%) 보조로만 씀
    private static final double YOUNG_RATIO_SHARE = 0.8;
    private static final double INDEPENDENT_STORE_SHARE = 0.2;

    private final AlleyPopulationRepository alleyPopulationRepository;
    private final AlleyStoreStatRepository alleyStoreStatRepository;

    public List<AlleyIndicators> load(Quarter base, BusinessCategory category, OperationType operationType) {
        Map<String, Integer> lastYearTotals = alleyPopulationRepository
                .findTotalsInQuarter(base.sameQuarterLastYear().code()).stream()
                .collect(Collectors.toMap(AlleyTotal::alleyCode, AlleyTotal::total));
        Map<String, AlleyStoreSum> currentStores = byAlley(sumStores(List.of(base.code()), category));
        Map<String, AlleyStoreSum> recentStores = byAlley(sumStores(recentQuarters(base), category));
        Map<String, AlleyStoreSum> allStores = byAlley(
                alleyStoreStatRepository.sumAllCategoriesByAlley(List.of(base.code())));

        return alleyPopulationRepository.findAllInQuarterWithAlley(base.code()).stream()
                .map(population -> toIndicators(population, operationType,
                        lastYearTotals, currentStores, recentStores, allStores))
                .toList();
    }

    private AlleyIndicators toIndicators(AlleyPopulation population, OperationType operationType,
            Map<String, Integer> lastYearTotals, Map<String, AlleyStoreSum> currentStores,
            Map<String, AlleyStoreSum> recentStores, Map<String, AlleyStoreSum> allStores) {
        String code = population.getAlley().getCode();
        double dailyAverage = population.dailyAverage();
        int weekendAverage = population.weekendDailyAverage();
        long storeCount = storeCountOf(currentStores.get(code));

        Map<Indicator, Double> values = new EnumMap<>(Indicator.class);
        values.put(Indicator.FOOT_TRAFFIC, operationType.isWeekendFocused() ? weekendAverage : dailyAverage);
        if (dailyAverage > 0) {
            values.put(Indicator.COMPETITION, storeCount / (dailyAverage / PER_TEN_THOUSAND));
        }
        AlleyStoreSum recent = recentStores.get(code);
        if (recent != null && recent.storeCount() > 0) {
            values.put(Indicator.STABILITY, (double) recent.closeCount() / recent.storeCount());
        }
        Integer lastYearTotal = lastYearTotals.get(code);
        if (lastYearTotal != null && lastYearTotal > 0) {
            values.put(Indicator.GROWTH, (double) population.getTotal() / lastYearTotal - 1);
        }
        Double youth = youthOf(population, allStores.get(code));
        if (youth != null) {
            values.put(Indicator.YOUTH, youth);
        }
        return new AlleyIndicators(population.getAlley(), values, weekendAverage, Math.toIntExact(storeCount));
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
