package com.blockpick.recommendation.domain;

import java.math.BigDecimal;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.blockpick.alley.domain.Alley;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "recommendation_item")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class RecommendationItem {

    @EmbeddedId
    private RecommendationItemId id;

    @MapsId("recommendationId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recommendation_id")
    private Recommendation recommendation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alley_code", nullable = false)
    private Alley alley;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal score;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private String scoreDetail;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    private String reasonText;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    private String cautionText;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private ReasonSource reasonSource;

    RecommendationItem(Recommendation recommendation, int itemRank, Alley alley, BigDecimal score,
            String scoreDetail) {
        this.id = new RecommendationItemId(null, itemRank);
        this.recommendation = recommendation;
        this.alley = alley;
        this.score = score;
        this.scoreDetail = scoreDetail;
        this.reasonSource = ReasonSource.TEMPLATE;
    }

    RecommendationItem copyFor(Recommendation owner) {
        RecommendationItem copy = new RecommendationItem(owner, getItemRank(), alley, score, scoreDetail);
        copy.reasonText = reasonText;
        copy.cautionText = cautionText;
        copy.reasonSource = reasonSource;
        return copy;
    }

    public int getItemRank() {
        return id.getItemRank();
    }

    public void applyLlmReason(String reasonText, String cautionText) {
        this.reasonText = reasonText;
        this.cautionText = cautionText;
        this.reasonSource = ReasonSource.LLM;
    }
}
