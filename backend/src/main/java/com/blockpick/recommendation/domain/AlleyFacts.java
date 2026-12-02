package com.blockpick.recommendation.domain;

import com.blockpick.rent.domain.RentBasis;

public record AlleyFacts(
        int weekendFootTraffic,
        int competitorCount,
        Integer monthlyRent,
        RentBasis rentBasis,
        String nearestStationName,
        Integer nearestDistanceM) {
}
