package com.blockpick.alley.domain;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "alley_store_stat")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AlleyStoreStat {

    @EmbeddedId
    private AlleyStoreStatId id;

    @Column(nullable = false)
    private int storeCount;

    @Column(nullable = false)
    private int franchiseCount;

    @Column(nullable = false)
    private int openCount;

    @Column(nullable = false)
    private int closeCount;
}
