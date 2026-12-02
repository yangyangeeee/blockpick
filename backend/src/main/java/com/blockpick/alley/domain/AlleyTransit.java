package com.blockpick.alley.domain;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "alley_transit")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AlleyTransit {

    @Id
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 7)
    private String alleyCode;

    @Column(nullable = false)
    private int nearestStationId;

    @Column(nullable = false, length = 30)
    private String nearestStationName;

    @Column(nullable = false, length = 60)
    private String nearestStationLines;

    @Column(name = "nearest_distance_m", nullable = false)
    private int nearestDistanceM;

    @Column(name = "stations_within_500m", nullable = false)
    private int stationsWithin500m;
}
