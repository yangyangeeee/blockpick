package com.blockpick.space.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.alley.domain.DistrictEnglishName;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.alley.repository.AlleyRepository;
import com.blockpick.alley.repository.AlleyStoreStatRepository;
import com.blockpick.global.exception.BadGatewayException;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.global.exception.ServiceUnavailableException;
import com.blockpick.recommendation.domain.Budget;
import com.blockpick.rent.domain.RegionRentStats;
import com.blockpick.rent.domain.RentBasis;
import com.blockpick.rent.domain.RoneRegion;
import com.blockpick.rent.repository.RoneRegionRepository;
import com.blockpick.rent.service.RentTableLoader;
import com.blockpick.space.client.KakaoLocalClient;
import com.blockpick.space.client.KakaoPlace;
import com.blockpick.space.dto.BudgetEstimateResponse;
import com.blockpick.space.dto.RealEstateAgentResponse;
import com.blockpick.space.dto.RentStatsResponse;
import com.blockpick.space.dto.SpaceOverviewResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SpaceService {

    static final String ALLEY_NOT_FOUND_MESSAGE = "골목을 찾을 수 없어요";
    static final String RENT_NOT_READY_MESSAGE = "임대 시세를 아직 받지 못했어요. 잠시 후 다시 시도해 주세요";
    static final String AGENTS_UNAVAILABLE_MESSAGE = "주변 부동산을 지금 불러올 수 없어요";
    static final String SEOUL_AVERAGE_NAME = "서울 평균";
    static final int CLOSURE_PERIOD_MONTHS = 3;
    static final double SQM_PER_PYEONG = 3.3058;
    private static final double THOUSAND_WON_PER_MAN_WON = 10.0;
    private static final int ONE_DECIMAL = 1;
    private static final String REGION_SEPARATOR = "·";

    private final AlleyRepository alleyRepository;
    private final AlleyStoreStatRepository alleyStoreStatRepository;
    private final RentTableLoader rentTableLoader;
    private final RoneRegionRepository roneRegionRepository;
    private final KakaoLocalClient kakaoLocalClient;

    public SpaceOverviewResponse overview(String alleyCode, Budget budget, BusinessCategory category) {
        Alley alley = findAlley(alleyCode);
        RegionRentStats stats = rentTableLoader.loadLatest().regionStats(alley.getDongCode())
                .orElseThrow(() -> new ServiceUnavailableException(RENT_NOT_READY_MESSAGE));
        Double rentPerSqmManWon = stats.rentPerM2() == null ? null
                : roundOneDecimal(stats.rentPerM2() / THOUSAND_WON_PER_MAN_WON);
        RentStatsResponse rentStats = new RentStatsResponse(
                regionNameOf(stats),
                stats.basis(),
                Quarter.parse(stats.quarter()).label(),
                stats.vacancyRate1f() == null ? null : roundOneDecimal(stats.vacancyRate1f()),
                null,
                rentPerSqmManWon,
                null,
                recentClosures(alleyCode, category),
                CLOSURE_PERIOD_MONTHS);
        return new SpaceOverviewResponse(alley.getCode(), alley.getDisplayName(),
                DistrictEnglishName.of(alley.getGuCode()), kakaoLocalClient.searchRadiusM(), rentStats,
                estimate(budget, rentPerSqmManWon));
    }

    public List<RealEstateAgentResponse> agents(String alleyCode) {
        Alley alley = findAlley(alleyCode);
        if (!kakaoLocalClient.isAvailable()) {
            throw new ServiceUnavailableException(AGENTS_UNAVAILABLE_MESSAGE);
        }
        try {
            return kakaoLocalClient.findRealEstateAgencies(alley.getLat(), alley.getLng()).stream()
                    .map(SpaceService::toAgent)
                    .toList();
        } catch (RestClientException exception) {
            log.warn("카카오 로컬 부동산 조회 실패: {}", alleyCode, exception);
            throw new BadGatewayException(AGENTS_UNAVAILABLE_MESSAGE, exception);
        }
    }

    // 예산별 월세 기준 ÷ ㎡당 임대료. 관리비·보증금 이자는 빼고 단순 계산
    static BudgetEstimateResponse estimate(Budget budget, Double rentPerSqmManWon) {
        if (budget == null || budget.monthlyRentCap() == null || rentPerSqmManWon == null || rentPerSqmManWon <= 0) {
            return null;
        }
        int monthlyBudget = budget.monthlyRentCap();
        int areaSqm = (int) Math.round(monthlyBudget / rentPerSqmManWon);
        return new BudgetEstimateResponse(monthlyBudget, areaSqm, (int) Math.round(areaSqm / SQM_PER_PYEONG));
    }

    private long recentClosures(String alleyCode, BusinessCategory category) {
        if (category == null || !category.hasStoreCategories()) {
            return alleyStoreStatRepository.sumLatestCloseCountAllCategories(alleyCode);
        }
        return alleyStoreStatRepository.sumLatestCloseCount(alleyCode, category.getStoreCategoryCodes());
    }

    private String regionNameOf(RegionRentStats stats) {
        if (stats.basis() == RentBasis.SEOUL_AVERAGE) {
            return SEOUL_AVERAGE_NAME;
        }
        return roneRegionRepository.findAllById(stats.regionCodes()).stream()
                .map(RoneRegion::getName)
                .sorted()
                .collect(Collectors.joining(REGION_SEPARATOR));
    }

    private Alley findAlley(String alleyCode) {
        return alleyRepository.findById(alleyCode)
                .orElseThrow(() -> new NotFoundException(ALLEY_NOT_FOUND_MESSAGE));
    }

    private static RealEstateAgentResponse toAgent(KakaoPlace place) {
        return new RealEstateAgentResponse(place.id(), place.name(), place.distanceMeters(), place.address(),
                place.phone(), place.placeUrl());
    }

    private static double roundOneDecimal(double value) {
        return BigDecimal.valueOf(value).setScale(ONE_DECIMAL, RoundingMode.HALF_UP).doubleValue();
    }
}
