package com.blockpick.recommendation.service;

import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import com.blockpick.explanation.domain.ReasonBatch;
import com.blockpick.explanation.domain.ReasonRequest;
import com.blockpick.explanation.service.ReasonGenerator;
import com.blockpick.global.concurrent.StripedLock;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.recommendation.domain.Recommendation;
import com.blockpick.recommendation.domain.RecommendationItem;
import com.blockpick.recommendation.domain.ScoreDetail;
import com.blockpick.recommendation.dto.RecommendationRequest;
import com.blockpick.recommendation.repository.RecommendationRepository;

import lombok.extern.slf4j.Slf4j;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Service
public class RecommendationReasonService {

    private final RecommendationRepository recommendationRepository;
    private final ReasonGenerator reasonGenerator;
    private final JsonMapper jsonMapper;
    private final TransactionTemplate readTransaction;
    private final TransactionTemplate writeTransaction;
    private final StripedLock generationLocks = new StripedLock();

    public RecommendationReasonService(RecommendationRepository recommendationRepository,
            ReasonGenerator reasonGenerator, JsonMapper jsonMapper, PlatformTransactionManager transactionManager) {
        this.recommendationRepository = recommendationRepository;
        this.reasonGenerator = reasonGenerator;
        this.jsonMapper = jsonMapper;
        this.readTransaction = new TransactionTemplate(transactionManager);
        this.readTransaction.setReadOnly(true);
        this.writeTransaction = new TransactionTemplate(transactionManager);
    }

    public boolean fillMissingReasons(Long recommendationId) {
        // 같은 추천에 대한 동시 요청은 앞 요청이 저장할 때까지 기다렸다가, 채워졌으면 LLM을 다시 부르지 않음
        return generationLocks.withLock(recommendationId, () -> fillIfMissing(recommendationId));
    }

    private boolean fillIfMissing(Long recommendationId) {
        ReasonRequest request = readTransaction.execute(status -> buildRequestIfMissing(recommendationId));
        if (request == null) {
            return true;
        }
        if (!reasonGenerator.isAvailable()) {
            return false;
        }
        List<ReasonBatch.AlleyReason> reasons;
        try {
            reasons = reasonGenerator.generate(request);
        } catch (RuntimeException exception) {
            log.warn("추천 {} 설명 생성 실패, 데이터 요약으로 대신함", recommendationId, exception);
            return false;
        }
        writeTransaction.executeWithoutResult(status -> apply(recommendationId, reasons));
        return true;
    }

    private ReasonRequest buildRequestIfMissing(Long recommendationId) {
        Recommendation recommendation = findWithItems(recommendationId);
        boolean allFilled = recommendation.getItems().stream().allMatch(item -> item.getReasonText() != null);
        if (allFilled || recommendation.getItems().isEmpty()) {
            return null;
        }
        RecommendationRequest conditions = jsonMapper.readValue(recommendation.getConditions(),
                RecommendationRequest.class);
        List<ReasonRequest.ReasonAlley> alleys = recommendation.getItems().stream()
                .map(item -> toReasonAlley(item, conditions))
                .toList();
        return new ReasonRequest(ReasonFactsWriter.conditions(conditions), alleys);
    }

    private ReasonRequest.ReasonAlley toReasonAlley(RecommendationItem item, RecommendationRequest conditions) {
        ScoreDetail detail = jsonMapper.readValue(item.getScoreDetail(), ScoreDetail.class);
        return new ReasonRequest.ReasonAlley(
                item.getAlley().getCode(),
                item.getItemRank(),
                item.getAlley().getDisplayName(),
                item.getScore().setScale(0, RoundingMode.HALF_UP).intValue(),
                ReasonFactsWriter.facts(detail, conditions.priorities()));
    }

    private void apply(Long recommendationId, List<ReasonBatch.AlleyReason> reasons) {
        Map<String, ReasonBatch.AlleyReason> byAlley = reasons.stream()
                .collect(Collectors.toMap(ReasonBatch.AlleyReason::alleyId, Function.identity(), (first, second) -> first));
        for (RecommendationItem item : findWithItems(recommendationId).getItems()) {
            ReasonBatch.AlleyReason reason = byAlley.get(item.getAlley().getCode());
            if (reason != null) {
                item.applyLlmReason(reason.reason(), reason.caution());
            }
        }
    }

    private Recommendation findWithItems(Long recommendationId) {
        return recommendationRepository.findWithItemsById(recommendationId)
                .orElseThrow(() -> new NotFoundException(RecommendationService.NOT_FOUND_MESSAGE));
    }
}
