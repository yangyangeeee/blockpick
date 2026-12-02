package com.blockpick.saved.domain;

import java.time.LocalDateTime;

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
@Table(name = "saved_alley")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SavedAlley {

    @EmbeddedId
    private SavedAlleyId id;

    @MapsId("alleyCode")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alley_code")
    private Alley alley;

    @JdbcTypeCode(SqlTypes.TINYINT)
    private Integer score;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private ScoreBasis scoreBasis;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public static SavedAlley of(Long userId, Alley alley, Integer score, ScoreBasis scoreBasis, LocalDateTime now) {
        SavedAlley saved = new SavedAlley();
        saved.id = new SavedAlleyId(userId, alley.getCode());
        saved.alley = alley;
        saved.score = score;
        saved.scoreBasis = scoreBasis;
        saved.createdAt = now;
        return saved;
    }

    public void updateScore(Integer score, ScoreBasis scoreBasis) {
        this.score = score;
        this.scoreBasis = scoreBasis;
    }
}
