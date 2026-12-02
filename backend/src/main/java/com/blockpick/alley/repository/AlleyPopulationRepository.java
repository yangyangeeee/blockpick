package com.blockpick.alley.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.blockpick.alley.domain.AlleyPopulation;
import com.blockpick.alley.domain.AlleyPopulationId;

public interface AlleyPopulationRepository extends JpaRepository<AlleyPopulation, AlleyPopulationId> {

    Optional<AlleyPopulation> findFirstByIdAlleyCodeOrderByIdQuarterDesc(String alleyCode);

    @Query("select max(p.id.quarter) from AlleyPopulation p")
    Optional<String> findLatestQuarter();

    @Query("select p from AlleyPopulation p join fetch p.alley where p.id.quarter = :quarter")
    List<AlleyPopulation> findAllInQuarterWithAlley(@Param("quarter") String quarter);

    @Query("""
            select new com.blockpick.alley.repository.AlleyTotal(p.id.alleyCode, p.total)
            from AlleyPopulation p where p.id.quarter = :quarter
            """)
    List<AlleyTotal> findTotalsInQuarter(@Param("quarter") String quarter);
}
