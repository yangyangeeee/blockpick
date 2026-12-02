package com.blockpick.recommendation.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;

import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import com.blockpick.alley.domain.Quarter;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.global.concurrent.StripedLock;
import com.blockpick.global.crypto.Sha256;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.global.exception.ServiceUnavailableException;
import com.blockpick.recommendation.domain.AlleyIndicators;
import com.blockpick.recommendation.domain.AlleyScorer;
import com.blockpick.recommendation.domain.Recommendation;
import com.blockpick.recommendation.domain.ScoreDetail;
import com.blockpick.recommendation.domain.ScoreWeights;
import com.blockpick.recommendation.domain.ScoredAlley;
import com.blockpick.recommendation.dto.CreateRecommendationResponse;
import com.blockpick.recommendation.dto.RecommendationRequest;
import com.blockpick.recommendation.dto.RecommendationResponse;
import com.blockpick.recommendation.repository.RecommendationRepository;

import lombok.RequiredArgsConstructor;
import tools.jackson.databind.json.JsonMapper;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RecommendationService {

    static final int RESULT_LIMIT = 3;
    static final String SCORING_VERSION = "v4";
    static final String NOT_FOUND_MESSAGE = "추천 결과를 찾을 수 없어요";
    static final String REASON_UNAVAILABLE_MESSAGE = "AI 설명을 지금 만들 수 없어요. 잠시 후 다시 시도해 주세요";
    private static final int SCORE_SCALE = 2;
    private static final String GUEST_OWNER = "guest";

    private final RecommendationRepository recommendationRepository;
    private final AlleyPopulationRepository alleyPopulationRepository;
    private final AlleyIndicatorLoader alleyIndicatorLoader;
    private final JsonMapper jsonMapper;
    private final RecommendationReasonService recommendationReasonService;
    private final RecommendationResponseMapper responseMapper;
    private final PlatformTransactionManager transactionManager;
    private final StripedLock ownerLocks = new StripedLock();

    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public CreateRecommendationResponse create(RecommendationRequest request, Long userId) {
        RecommendationRequest conditions = request.normalized();
        Quarter base = latestQuarter();
        String conditionsJson = jsonMapper.writeValueAsString(conditions);
        String conditionHash = Sha256.hex(SCORING_VERSION + ":" + conditionsJson);
        Long id = ownerLocks.withLock(lockKey(conditionHash, base.code(), userId), () -> inTransaction(
                () -> findOrCreate(conditions, conditionsJson, conditionHash, base, userId)));
        recommendationReasonService.fillMissingReasons(id);
        return new CreateRecommendationResponse(String.valueOf(id));
    }

    public RecommendationResponse get(String id, Long viewerId) {
        return responseMapper.toResponse(findVisible(id, viewerId));
    }

    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public RecommendationResponse regenerateReasons(String id, Long viewerId) {
        Recommendation recommendation = inTransaction(() -> findVisible(id, viewerId));
        if (!recommendationReasonService.fillMissingReasons(recommendation.getId())) {
            throw new ServiceUnavailableException(REASON_UNAVAILABLE_MESSAGE);
        }
        return inTransaction(() -> get(id, viewerId));
    }

    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public int claimGuestRecommendations(Long userId, List<String> ids) {
        int claimed = 0;
        for (String id : ids) {
            Optional<Recommendation> guest = parseId(id).flatMap(recommendationRepository::findById)
                    .filter(Recommendation::isGuest);
            if (guest.isPresent()) {
                Recommendation source = guest.get();
                ownerLocks.withLock(lockKey(source.getConditionHash(), source.getBaseQuarter(), userId),
                        () -> inTransaction(() -> claimOne(source.getId(), userId)));
                claimed++;
            }
        }
        return claimed;
    }

    private Long findOrCreate(RecommendationRequest conditions, String conditionsJson, String conditionHash,
            Quarter base, Long userId) {
        Optional<Recommendation> owned = findOwned(conditionHash, base.code(), userId);
        if (owned.isPresent()) {
            owned.get().touch();
            return owned.get().getId();
        }
        Recommendation created = recommendationRepository
                .findFirstByConditionHashAndBaseQuarterOrderByIdDesc(conditionHash, base.code())
                .flatMap(cached -> recommendationRepository.findWithItemsById(cached.getId()))
                .map(cached -> cached.copyFor(userId))
                .orElseGet(() -> calculate(conditions, conditionsJson, conditionHash, base, userId));
        return recommendationRepository.save(created).getId();
    }

    private Long claimOne(Long sourceId, Long userId) {
        Recommendation source = recommendationRepository.findWithItemsById(sourceId).orElseThrow();
        Optional<Recommendation> owned = findOwned(source.getConditionHash(), source.getBaseQuarter(), userId);
        if (owned.isPresent()) {
            owned.get().touch();
            return owned.get().getId();
        }
        return recommendationRepository.save(source.copyFor(userId)).getId();
    }

    private Optional<Recommendation> findOwned(String conditionHash, String baseQuarter, Long userId) {
        if (userId == null) {
            return recommendationRepository
                    .findFirstByConditionHashAndBaseQuarterAndUserIdIsNullOrderByIdDesc(conditionHash, baseQuarter);
        }
        return recommendationRepository
                .findFirstByConditionHashAndBaseQuarterAndUserIdOrderByIdDesc(conditionHash, baseQuarter, userId);
    }

    private Recommendation calculate(RecommendationRequest conditions, String conditionsJson,
            String conditionHash, Quarter base, Long userId) {
        List<AlleyIndicators> indicators = alleyIndicatorLoader.load(base, conditions.category(),
                conditions.operationType());
        ScoreWeights weights = ScoreWeights.of(conditions.priorities(), conditions.operationType());
        List<ScoredAlley> ranked = AlleyScorer.rank(indicators, conditions.area().districtCode(),
                weights, conditions.budget(), RESULT_LIMIT);

        Recommendation recommendation = Recommendation.create(conditionsJson, conditionHash, base.code(), userId);
        for (ScoredAlley scored : ranked) {
            ScoreDetail detail = ScoreDetail.of(scored, conditions.unsupportedPriorities(),
                    conditions.operationType().isWeekendFocused());
            recommendation.addItem(scored.source().alley(), toStoredScore(scored.score()),
                    jsonMapper.writeValueAsString(detail));
        }
        return recommendation;
    }

    private Recommendation findVisible(String id, Long viewerId) {
        return parseId(id)
                .flatMap(recommendationRepository::findWithItemsById)
                .filter(recommendation -> recommendation.isVisibleTo(viewerId))
                .orElseThrow(() -> new NotFoundException(NOT_FOUND_MESSAGE));
    }

    private <T> T inTransaction(Supplier<T> work) {
        return new TransactionTemplate(transactionManager).execute(status -> work.get());
    }

    private String lockKey(String conditionHash, String baseQuarter, Long userId) {
        return conditionHash + baseQuarter + (userId == null ? GUEST_OWNER : userId);
    }

    private Quarter latestQuarter() {
        return alleyPopulationRepository.findLatestQuarter()
                .map(Quarter::parse)
                .orElseThrow(() -> new IllegalStateException("유동인구 데이터가 적재되지 않음"));
    }

    private BigDecimal toStoredScore(double score) {
        return BigDecimal.valueOf(score).setScale(SCORE_SCALE, RoundingMode.HALF_UP);
    }

    private Optional<Long> parseId(String id) {
        try {
            return Optional.of(Long.parseLong(id));
        } catch (NumberFormatException exception) {
            return Optional.empty();
        }
    }
}
