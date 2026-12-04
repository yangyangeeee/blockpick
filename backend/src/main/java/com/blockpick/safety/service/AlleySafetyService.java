package com.blockpick.safety.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.repository.AlleyRepository;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.safety.client.SafetyInfoClient;
import com.blockpick.safety.client.SafetyInfoProperties;
import com.blockpick.safety.domain.GeoDistance;
import com.blockpick.safety.domain.NearbyMarket;
import com.blockpick.safety.dto.AlleySafetyResponse;
import com.blockpick.safety.dto.SafetyFacilityResponse;
import com.blockpick.safety.dto.UnavailableInfoResponse;
import com.blockpick.safety.repository.MarketSafetyRepository;
import com.blockpick.safety.service.InspectionCache.CachedInspection;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AlleySafetyService {

    static final String ALLEY_NOT_FOUND_MESSAGE = "골목을 찾을 수 없어요";
    static final int MAX_FACILITIES = 3;
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    static final List<UnavailableInfoResponse> UNAVAILABLE = List.of(
            new UnavailableInfoResponse("노후 공공시설물(30년 이상)", "시군구까지만 공개"),
            new UnavailableInfoResponse("지반침하 이력", "지자체 단위 통계만"),
            new UnavailableInfoResponse("시장 건물 구조 점검", "기관 간 시설번호 미연결"));

    private final AlleyRepository alleyRepository;
    private final MarketSafetyRepository marketSafetyRepository;
    private final SafetyInfoClient safetyInfoClient;
    private final SafetyInfoProperties properties;
    private final InspectionCache inspectionCache;

    public AlleySafetyResponse getSafety(String alleyCode) {
        Alley alley = alleyRepository.findById(alleyCode)
                .orElseThrow(() -> new NotFoundException(ALLEY_NOT_FOUND_MESSAGE));
        List<NearbyMarket> markets = findNearbyMarkets(alley);
        List<CachedInspection> inspections = inspectAll(markets);
        List<SafetyFacilityResponse> facilities = new ArrayList<>();
        Instant oldestFetch = Instant.now();
        for (int i = 0; i < markets.size(); i++) {
            CachedInspection cached = inspections.get(i);
            if (cached == null) {
                facilities.add(SafetyFacilityResponse.failed(markets.get(i)));
                continue;
            }
            facilities.add(SafetyFacilityResponse.of(markets.get(i), cached.inspection()));
            oldestFetch = cached.fetchedAt().isBefore(oldestFetch) ? cached.fetchedAt() : oldestFetch;
        }
        return new AlleySafetyResponse(properties.radiusM(), LocalDate.ofInstant(oldestFetch, SEOUL),
                facilities, UNAVAILABLE);
    }

    List<NearbyMarket> findNearbyMarkets(Alley alley) {
        return marketSafetyRepository.findByMatchedTrue().stream()
                .map(market -> new NearbyMarket(market, (int) Math.round(GeoDistance.meters(
                        alley.getLat(), alley.getLng(), market.getLat(), market.getLng()))))
                .filter(nearby -> nearby.distanceM() <= properties.radiusM())
                .sorted(Comparator.comparingInt(NearbyMarket::distanceM))
                .limit(MAX_FACILITIES)
                .toList();
    }

    private List<CachedInspection> inspectAll(List<NearbyMarket> markets) {
        try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<CachedInspection>> futures = markets.stream()
                    .map(market -> executor.submit(() -> inspect(market)))
                    .toList();
            return futures.stream().map(AlleySafetyService::resultOf).toList();
        }
    }

    private static CachedInspection resultOf(Future<CachedInspection> future) {
        try {
            return future.get();
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            return null;
        } catch (ExecutionException exception) {
            return null;
        }
    }

    private CachedInspection inspect(NearbyMarket nearby) {
        if (!safetyInfoClient.isAvailable()) {
            return null;
        }
        try {
            return inspectionCache.get(nearby.market().getMoisFcltyCd(), safetyInfoClient::findMarketInspection);
        } catch (RuntimeException exception) {
            log.warn("전통시장 안전정보 조회 실패: {} ({})", nearby.market().getMoisFcltyCd(),
                    exception.getClass().getSimpleName());
            return null;
        }
    }
}
