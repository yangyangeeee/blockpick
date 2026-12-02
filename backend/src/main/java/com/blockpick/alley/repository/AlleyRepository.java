package com.blockpick.alley.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.blockpick.alley.domain.Alley;

public interface AlleyRepository extends JpaRepository<Alley, String> {
}
