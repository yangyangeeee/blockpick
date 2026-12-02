package com.blockpick.recommendation.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.blockpick.recommendation.domain.Recommendation;

public interface RecommendationRepository extends JpaRepository<Recommendation, Long> {

    Optional<Recommendation> findFirstByConditionHashAndBaseQuarterAndUserIdIsNullOrderByIdDesc(
            String conditionHash, String baseQuarter);

    Optional<Recommendation> findFirstByConditionHashAndBaseQuarterAndUserIdOrderByIdDesc(
            String conditionHash, String baseQuarter, Long userId);

    Optional<Recommendation> findFirstByConditionHashAndBaseQuarterOrderByIdDesc(
            String conditionHash, String baseQuarter);

    long countByUserId(Long userId);

    @Query("select r.id from Recommendation r where r.userId = :userId order by r.createdAt desc, r.id desc")
    List<Long> findHistoryIds(@Param("userId") Long userId, Pageable pageable);

    @EntityGraph(attributePaths = {"items", "items.alley"})
    @Query("select r from Recommendation r where r.id in :ids")
    List<Recommendation> findAllWithItemsByIdIn(@Param("ids") Collection<Long> ids);

    @Modifying
    @Query("delete from Recommendation r where r.userId = :userId")
    int deleteAllByUserId(@Param("userId") Long userId);

    @EntityGraph(attributePaths = {"items", "items.alley"})
    @Query("select r from Recommendation r where r.id = :id")
    Optional<Recommendation> findWithItemsById(@Param("id") Long id);
}
