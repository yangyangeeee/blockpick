package com.blockpick.recommendation.service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.recommendation.domain.Recommendation;
import com.blockpick.recommendation.dto.RecommendationResponse;
import com.blockpick.recommendation.repository.RecommendationRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RecommendationHistoryService {

    static final int HISTORY_LIMIT = 50;

    private final RecommendationRepository recommendationRepository;
    private final RecommendationResponseMapper responseMapper;

    public List<RecommendationResponse> list(Long userId, int limit) {
        List<Long> ids = recommendationRepository.findHistoryIds(userId,
                PageRequest.of(0, Math.min(Math.max(limit, 1), HISTORY_LIMIT)));
        if (ids.isEmpty()) {
            return List.of();
        }
        Map<Long, Integer> order = ids.stream()
                .collect(Collectors.toMap(Function.identity(), ids::indexOf));
        return recommendationRepository.findAllWithItemsByIdIn(ids).stream()
                .sorted(Comparator.comparingInt((Recommendation recommendation) -> order.get(recommendation.getId())))
                .map(responseMapper::toResponse)
                .toList();
    }

    @Transactional
    public void deleteAll(Long userId) {
        recommendationRepository.deleteAllByUserId(userId);
    }
}
