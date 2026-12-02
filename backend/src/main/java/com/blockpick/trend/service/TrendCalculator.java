package com.blockpick.trend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.alley.domain.Quarter;
import com.blockpick.recommendation.domain.AlleyIndicators;
import com.blockpick.recommendation.domain.AlleyScorer;
import com.blockpick.recommendation.domain.Budget;
import com.blockpick.recommendation.domain.OperationType;
import com.blockpick.recommendation.domain.ScoreDetail;
import com.blockpick.recommendation.domain.ScoreWeights;
import com.blockpick.recommendation.domain.ScoredAlley;
import com.blockpick.recommendation.service.AlleyIndicatorLoader;
import com.blockpick.trend.domain.TrendRow;

import lombok.RequiredArgsConstructor;
import tools.jackson.databind.json.JsonMapper;

@Component
@RequiredArgsConstructor
public class TrendCalculator {

    private static final OperationType TREND_OPERATION_TYPE = OperationType.TEMPORARY;
    private static final int SCORE_SCALE = 2;

    private final AlleyIndicatorLoader alleyIndicatorLoader;
    private final JsonMapper jsonMapper;

    public List<TrendRow> calculate(Quarter quarter, BusinessCategory category) {
        List<AlleyIndicators> indicators = alleyIndicatorLoader.load(quarter, category, TREND_OPERATION_TYPE);
        List<ScoredAlley> ranked = AlleyScorer.rankAll(indicators, ScoreWeights.trend(), Budget.UNDECIDED);
        List<TrendRow> rows = new ArrayList<>(ranked.size());
        for (int index = 0; index < ranked.size(); index++) {
            ScoredAlley scored = ranked.get(index);
            ScoreDetail detail = ScoreDetail.of(scored, List.of(), TREND_OPERATION_TYPE.isWeekendFocused());
            rows.add(new TrendRow(scored.source().alleyCode(), index + 1,
                    BigDecimal.valueOf(scored.score()).setScale(SCORE_SCALE, RoundingMode.HALF_UP),
                    jsonMapper.writeValueAsString(detail)));
        }
        return rows;
    }
}
