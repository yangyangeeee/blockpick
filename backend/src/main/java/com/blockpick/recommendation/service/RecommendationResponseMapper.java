package com.blockpick.recommendation.service;

import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.photo.domain.AlleyPhoto;
import com.blockpick.photo.service.PhotoService;
import com.blockpick.recommendation.domain.Recommendation;
import com.blockpick.recommendation.domain.RecommendationItem;
import com.blockpick.recommendation.domain.ScoreDetail;
import com.blockpick.recommendation.dto.AlleyMetricsResponse;
import com.blockpick.recommendation.dto.AlleyRecommendationResponse;
import com.blockpick.recommendation.dto.RecommendationRequest;
import com.blockpick.recommendation.dto.RecommendationResponse;

import lombok.RequiredArgsConstructor;
import tools.jackson.databind.json.JsonMapper;

@Component
@RequiredArgsConstructor
public class RecommendationResponseMapper {

    private static final String ADDRESS_SEPARATOR = " ";

    private final JsonMapper jsonMapper;
    private final PhotoService photoService;

    public RecommendationResponse toResponse(Recommendation recommendation) {
        RecommendationRequest conditions = jsonMapper.readValue(recommendation.getConditions(),
                RecommendationRequest.class);
        Map<String, AlleyPhoto> photos = photoService.findAll(recommendation.getItems().stream()
                .map(item -> item.getAlley().getCode())
                .toList());
        List<AlleyRecommendationResponse> alleys = recommendation.getItems().stream()
                .map(item -> toAlleyResponse(item, photos.get(item.getAlley().getCode())))
                .toList();
        return new RecommendationResponse(String.valueOf(recommendation.getId()), recommendation.getCreatedAt(),
                Quarter.parse(recommendation.getBaseQuarter()).label(), conditions, alleys);
    }

    private AlleyRecommendationResponse toAlleyResponse(RecommendationItem item, AlleyPhoto photo) {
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
                new AlleyMetricsResponse(detail.weekendFootTraffic(), detail.competitorCount(), detail.monthlyRent(),
                        detail.monthlyRent() == null ? null : detail.rentBasis()),
                photo == null ? null : photo.getImageUrl(),
                photo == null ? null : photo.credit());
    }
}
