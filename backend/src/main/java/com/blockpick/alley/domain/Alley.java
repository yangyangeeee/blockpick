package com.blockpick.alley.domain;

import java.math.BigDecimal;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "alley")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Alley {

    @Id
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 7)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 150)
    private String displayName;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 5)
    private String guCode;

    @Column(nullable = false, length = 20)
    private String guName;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 8)
    private String dongCode;

    @Column(nullable = false, length = 30)
    private String dongName;

    @Column(nullable = false)
    private int xTm;

    @Column(nullable = false)
    private int yTm;

    @Column(nullable = false, precision = 9, scale = 6)
    private BigDecimal lat;

    @Column(nullable = false, precision = 9, scale = 6)
    private BigDecimal lng;

    @Column(name = "area_m2", nullable = false)
    private int areaM2;

    @Column(nullable = false)
    private boolean hasRoneRegion;

    @Builder
    private Alley(String code, String name, String displayName, String guCode, String guName,
            String dongCode, String dongName, int xTm, int yTm, BigDecimal lat, BigDecimal lng,
            int areaM2, boolean hasRoneRegion) {
        this.code = code;
        this.name = name;
        this.displayName = displayName;
        this.guCode = guCode;
        this.guName = guName;
        this.dongCode = dongCode;
        this.dongName = dongName;
        this.xTm = xTm;
        this.yTm = yTm;
        this.lat = lat;
        this.lng = lng;
        this.areaM2 = areaM2;
        this.hasRoneRegion = hasRoneRegion;
    }
}
