package com.blockpick.alley.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.blockpick.alley.domain.AlleyPopulation;
import com.blockpick.alley.domain.AlleyPopulationId;

public interface AlleyPopulationRepository extends JpaRepository<AlleyPopulation, AlleyPopulationId> {

    Optional<AlleyPopulation> findFirstByIdAlleyCodeOrderByIdQuarterDesc(String alleyCode);
}
