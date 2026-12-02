package com.blockpick.recommendation.domain;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.blockpick.alley.domain.Alley;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "recommendation")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Recommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 36)
    private String claimToken;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private String conditions;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 64)
    private String conditionHash;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 5)
    private String baseQuarter;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "recommendation", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id.itemRank")
    private List<RecommendationItem> items = new ArrayList<>();

    public static Recommendation create(String conditions, String conditionHash, String baseQuarter, Long userId) {
        Recommendation recommendation = new Recommendation();
        recommendation.userId = userId;
        recommendation.conditions = conditions;
        recommendation.conditionHash = conditionHash;
        recommendation.baseQuarter = baseQuarter;
        recommendation.createdAt = LocalDateTime.now();
        return recommendation;
    }

    public Recommendation copyFor(Long ownerId) {
        Recommendation copy = create(conditions, conditionHash, baseQuarter, ownerId);
        items.forEach(item -> copy.items.add(item.copyFor(copy)));
        return copy;
    }

    public boolean isVisibleTo(Long viewerId) {
        return userId == null || userId.equals(viewerId);
    }

    public boolean isGuest() {
        return userId == null;
    }

    public void touch() {
        this.createdAt = LocalDateTime.now();
    }

    public void addItem(Alley alley, BigDecimal score, String scoreDetail) {
        int rank = items.size() + 1;
        items.add(new RecommendationItem(this, rank, alley, score, scoreDetail));
    }
}
