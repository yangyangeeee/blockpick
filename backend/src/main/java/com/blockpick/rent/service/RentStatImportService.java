package com.blockpick.rent.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.rent.client.RoneClient;
import com.blockpick.rent.client.RoneProperties;
import com.blockpick.rent.client.RoneRow;
import com.blockpick.rent.domain.DistrictRentStat;
import com.blockpick.rent.domain.RoneRegion;
import com.blockpick.rent.repository.DistrictRentStatRepository;
import com.blockpick.rent.repository.RoneRegionRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/** R-ONE 최신 분기 임대료·공실률을 받아 district_rent_stat에 저장 (같은 분기면 덮어씀) */
@Slf4j
@Service
@RequiredArgsConstructor
public class RentStatImportService {

    private static final int RATE_SCALE = 2;

    private final RoneClient roneClient;
    private final RoneProperties roneProperties;
    private final RoneRegionRepository roneRegionRepository;
    private final DistrictRentStatRepository districtRentStatRepository;

    public record ImportResult(String quarter, int savedRegions) {
    }

    @Transactional
    public ImportResult importLatest() {
        RoneProperties.Tables tables = roneProperties.tables();
        List<RoneRow> rentRows = roneClient.fetchQuarterly(tables.smallStoreRent());
        String period = latestPeriod(rentRows);
        Map<Integer, Double> rent = valuesIn(rentRows, period);
        Map<Integer, Double> smallVacancy = valuesIn(roneClient.fetchQuarterly(tables.smallStoreVacancy()), period);
        Map<Integer, Double> firstFloorVacancy = valuesIn(
                roneClient.fetchQuarterly(tables.firstFloorVacancy()), period);

        String quarter = RoneRow.quarterCodeOf(period);
        Set<Integer> seoulRegions = roneRegionRepository.findAll().stream()
                .map(RoneRegion::getCode)
                .collect(Collectors.toSet());
        List<DistrictRentStat> stats = seoulRegions.stream()
                .map(code -> new DistrictRentStat(code, quarter,
                        toDecimal(firstFloorVacancy.get(code)), toDecimal(smallVacancy.get(code)),
                        toDecimal(rent.get(code))))
                .toList();
        districtRentStatRepository.saveAll(stats);
        log.info("R-ONE 임대 시세 저장: {}분기, 상권 {}곳", quarter, stats.size());
        return new ImportResult(quarter, stats.size());
    }

    private String latestPeriod(List<RoneRow> rows) {
        return rows.stream()
                .map(RoneRow::period)
                .max(Comparator.naturalOrder())
                .orElseThrow(() -> new IllegalStateException("R-ONE 임대료 응답이 비어 있음"));
    }

    private Map<Integer, Double> valuesIn(List<RoneRow> rows, String period) {
        return rows.stream()
                .filter(row -> row.period().equals(period))
                .collect(Collectors.toMap(RoneRow::regionCode, RoneRow::value, (first, second) -> first));
    }

    private BigDecimal toDecimal(Double value) {
        return value == null ? null : BigDecimal.valueOf(value).setScale(RATE_SCALE, RoundingMode.HALF_UP);
    }
}
