package com.blockpick.trend.domain;

import java.math.BigDecimal;
import java.math.RoundingMode;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.blockpick.alley.domain.Alley;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "alley_trend")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AlleyTrend {

    @EmbeddedId
    private AlleyTrendId id;

    @MapsId("alleyCode")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alley_code")
    private Alley alley;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(nullable = false)
    private int trendRank;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal score;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private String scoreDetail;

    public int roundedScore() {
        return score.setScale(0, RoundingMode.HALF_UP).intValue();
    }
}
