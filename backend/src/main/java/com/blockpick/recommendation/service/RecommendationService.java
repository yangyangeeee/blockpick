package com.blockpick.recommendation.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.global.concurrent.StripedLock;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.global.exception.ServiceUnavailableException;
import com.blockpick.recommendation.domain.AlleyIndicators;
import com.blockpick.recommendation.domain.AlleyScorer;
import com.blockpick.recommendation.domain.Recommendation;
import com.blockpick.recommendation.domain.RecommendationItem;
import com.blockpick.recommendation.domain.ScoreDetail;
import com.blockpick.recommendation.domain.ScoreWeights;
import com.blockpick.recommendation.domain.ScoredAlley;
import com.blockpick.recommendation.dto.AlleyMetricsResponse;
import com.blockpick.recommendation.dto.AlleyRecommendationResponse;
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
    private static final String ADDRESS_SEPARATOR = " ";

    private final RecommendationRepository recommendationRepository;
    private final AlleyPopulationRepository alleyPopulationRepository;
    private final AlleyIndicatorLoader alleyIndicatorLoader;
    private final JsonMapper jsonMapper;
    private final RecommendationReasonService recommendationReasonService;
    private final PlatformTransactionManager transactionManager;
    private final StripedLock creationLocks = new StripedLock();

    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public CreateRecommendationResponse create(RecommendationRequest request) {
        RecommendationRequest conditions = request.normalized();
        Quarter base = latestQuarter();
        String conditionsJson = jsonMapper.writeValueAsString(conditions);
        String conditionHash = ConditionHasher.sha256(SCORING_VERSION + ":" + conditionsJson);
        // 같은 조건이 동시에 들어와도(연속 클릭 등) 추천을 한 건만 만들도록 저장이 끝날 때까지 기다리게 함
        Long id = creationLocks.withLock(conditionHash + base.code(), () -> new TransactionTemplate(transactionManager)
                .execute(status -> findOrSave(conditions, conditionsJson, conditionHash, base)));
        recommendationReasonService.fillMissingReasons(id);
        return new CreateRecommendationResponse(String.valueOf(id));
    }

    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    public RecommendationResponse regenerateReasons(String id) {
        Long recommendationId = parseId(id).orElseThrow(() -> new NotFoundException(NOT_FOUND_MESSAGE));
        if (!recommendationReasonService.fillMissingReasons(recommendationId)) {
            throw new ServiceUnavailableException(REASON_UNAVAILABLE_MESSAGE);
        }
        return get(id);
    }

    private Long findOrSave(RecommendationRequest conditions, String conditionsJson, String conditionHash,
            Quarter base) {
        return recommendationRepository
                .findFirstByConditionHashAndBaseQuarterAndUserIdIsNullOrderByIdDesc(conditionHash, base.code())
                .orElseGet(() -> saveNew(conditions, conditionsJson, conditionHash, base))
                .getId();
    }

    public RecommendationResponse get(String id) {
        Recommendation recommendation = parseId(id)
                .flatMap(recommendationRepository::findWithItemsById)
                .orElseThrow(() -> new NotFoundException(NOT_FOUND_MESSAGE));
        return toResponse(recommendation);
    }

    private Recommendation saveNew(RecommendationRequest conditions, String conditionsJson,
            String conditionHash, Quarter base) {
        List<AlleyIndicators> indicators = alleyIndicatorLoader.load(base, conditions.category(),
                conditions.operationType());
        ScoreWeights weights = ScoreWeights.of(conditions.priorities(), conditions.operationType());
        List<ScoredAlley> ranked = AlleyScorer.rank(indicators, conditions.area().districtCode(),
                weights, conditions.budget(), RESULT_LIMIT);

        Recommendation recommendation = Recommendation.create(conditionsJson, conditionHash, base.code());
        for (ScoredAlley scored : ranked) {
            ScoreDetail detail = ScoreDetail.of(scored, conditions.unsupportedPriorities(),
                    conditions.operationType().isWeekendFocused());
            recommendation.addItem(scored.source().alley(), toStoredScore(scored.score()),
                    jsonMapper.writeValueAsString(detail));
        }
        return recommendationRepository.save(recommendation);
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

    private RecommendationResponse toResponse(Recommendation recommendation) {
        RecommendationRequest conditions = jsonMapper.readValue(recommendation.getConditions(),
                RecommendationRequest.class);
        List<AlleyRecommendationResponse> alleys = recommendation.getItems().stream()
                .map(this::toAlleyResponse)
                .toList();
        return new RecommendationResponse(String.valueOf(recommendation.getId()), recommendation.getCreatedAt(),
                Quarter.parse(recommendation.getBaseQuarter()).label(), conditions, alleys);
    }

    private AlleyRecommendationResponse toAlleyResponse(RecommendationItem item) {
        ScoreDetail detail = jsonMapper.readValue(item.getScoreDetail(), ScoreDetail.class);
        Alley alley = item.getAlley();
        return new AlleyRecommendationResponse(
                alley.getCode(),
                item.getItemRank(),
                alley.getDisplayName(),
                alley.getGuName() + ADDRESS_SEPARATOR + alley.getDongName(),
                item.getScore().setScale(0, RoundingMode.HALF_UP).intValue(),
                HighlightWriter.summary(detail),
                item.getReasonText(),
                item.getCautionText(),
                HighlightWriter.highlights(detail),
                new AlleyMetricsResponse(detail.weekendFootTraffic(), detail.competitorCount(), detail.monthlyRent()),
                null);
    }
}
