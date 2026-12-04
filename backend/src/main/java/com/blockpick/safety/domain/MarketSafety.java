package com.blockpick.safety.domain;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "market_safety")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MarketSafety {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20)
    private String kalisFcltyNo;

    @Column(nullable = false, length = 50)
    private String marketName;

    @Column(length = 20, unique = true)
    private String moisFcltyCd;

    @Column(precision = 10, scale = 7)
    private BigDecimal lat;

    @Column(precision = 10, scale = 7)
    private BigDecimal lng;

    @Column(length = 100)
    private String address;

    @Column(nullable = false)
    private boolean matched;
}
