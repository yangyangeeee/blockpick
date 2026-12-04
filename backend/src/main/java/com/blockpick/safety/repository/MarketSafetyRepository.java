package com.blockpick.safety.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.blockpick.safety.domain.MarketSafety;

public interface MarketSafetyRepository extends JpaRepository<MarketSafety, Long> {

    List<MarketSafety> findByMatchedTrue();
}
