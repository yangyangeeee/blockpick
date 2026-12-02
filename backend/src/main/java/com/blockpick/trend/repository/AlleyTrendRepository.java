package com.blockpick.trend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.blockpick.trend.domain.AlleyTrend;
import com.blockpick.trend.domain.AlleyTrendId;

public interface AlleyTrendRepository extends JpaRepository<AlleyTrend, AlleyTrendId> {

    @Query("select max(t.id.quarter) from AlleyTrend t")
    Optional<String> findLatestQuarter();

    boolean existsByIdQuarter(String quarter);

    List<AlleyTrend> findByIdQuarterAndIdCategoryCodeAndIdAlleyCodeIn(String quarter, String categoryCode,
            Collection<String> alleyCodes);

    @Query("""
            select t from AlleyTrend t join fetch t.alley a
            where t.id.quarter = :quarter and t.id.categoryCode = :category
              and (:districtCode is null or a.guCode = :districtCode)
            order by t.trendRank
            """)
    List<AlleyTrend> findRanking(@Param("quarter") String quarter, @Param("category") String category,
            @Param("districtCode") String districtCode, Pageable pageable);

    @Query("""
            select t.id.alleyCode from AlleyTrend t join t.alley a
            where t.id.quarter = :quarter and t.id.categoryCode = :category
              and (:districtCode is null or a.guCode = :districtCode)
            order by t.trendRank
            """)
    List<String> findRankedCodes(@Param("quarter") String quarter, @Param("category") String category,
            @Param("districtCode") String districtCode);

    @Query("""
            select t from AlleyTrend t join fetch t.alley a
            where t.id.quarter = :quarter and t.id.categoryCode = :category
              and (replace(a.displayName, ' ', '') like :pattern escape '!'
                   or a.guName like :pattern escape '!')
            order by t.trendRank
            """)
    List<AlleyTrend> search(@Param("quarter") String quarter, @Param("category") String category,
            @Param("pattern") String pattern);
}
