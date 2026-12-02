package com.blockpick.recommendation.domain;

import com.blockpick.rent.domain.RentBasis;

/** 점수와 별개로 화면·근거 문장에 보여 줄 골목 값. 데이터가 없으면 null */
public record AlleyFacts(
        int weekendFootTraffic,
        int competitorCount,
        Integer monthlyRent,
        RentBasis rentBasis,
        String nearestStationName,
        Integer nearestDistanceM) {
}
