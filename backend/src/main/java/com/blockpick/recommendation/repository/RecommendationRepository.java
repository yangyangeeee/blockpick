package com.blockpick.recommendation.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.blockpick.recommendation.domain.Recommendation;

public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {

    Optional<Recommendation> findFirstByConditionHashAndBaseQuarterAndUserIdIsNullOrderByIdDesc(
            String conditionHash, String baseQuarter);

    @EntityGraph(attributePaths = {"items", "items.alley"})
    @Query("select r from Recommendation r where r.id = :id")
    Optional<Recommendation> findWithItemsById(@Param("id") Long id);
}
