package com.blockpick.rent.domain;

import java.util.List;

public record RegionRentStats(
        List<Integer> regionCodes,
        RentBasis basis,
        String quarter,
        Double vacancyRate1f,
        Double rentPerM2) {
}
