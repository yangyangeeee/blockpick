package com.blockpick.rent.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.blockpick.rent.domain.DistrictRentStat;
import com.blockpick.rent.domain.DistrictRentStatId;

public interface DistrictRentStatRepository extends JpaRepository<DistrictRentStat, DistrictRentStatId> {

    @Query("select max(s.id.quarter) from DistrictRentStat s")
    Optional<String> findLatestQuarter();

    List<DistrictRentStat> findAllByIdQuarter(String quarter);
}
