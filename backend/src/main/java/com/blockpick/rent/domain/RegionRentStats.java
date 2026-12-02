package com.blockpick.rent.domain;

import java.util.List;

// rentPerM2 단위는 천원/㎡ (R-ONE 소규모 상가)
public record RegionRentStats(
        List<Integer> regionCodes,
        RentBasis basis,
        String quarter,
        Double vacancyRate1f,
        Double rentPerM2) {
}
