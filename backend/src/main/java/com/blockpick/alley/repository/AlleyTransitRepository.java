package com.blockpick.alley.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.blockpick.alley.domain.AlleyTransit;

public interface AlleyTransitRepository extends JpaRepository<AlleyTransit, String> {
}
