package com.blockpick.rent.service;

import org.springframework.stereotype.Component;

import com.blockpick.rent.domain.RentTable;
import com.blockpick.rent.repository.DistrictRentStatRepository;
import com.blockpick.rent.repository.RoneRegionDongRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RentTableLoader {

    private final DistrictRentStatRepository districtRentStatRepository;
    private final RoneRegionDongRepository roneRegionDongRepository;

    public RentTable loadLatest() {
        return districtRentStatRepository.findLatestQuarter()
                .map(quarter -> RentTable.of(quarter, districtRentStatRepository.findAllByIdQuarter(quarter),
                        roneRegionDongRepository.findAll()))
                .orElseGet(RentTable::empty);
    }
}
