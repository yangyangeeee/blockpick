package com.blockpick.alley.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.blockpick.alley.domain.AlleyStoreStat;
import com.blockpick.alley.domain.AlleyStoreStatId;

public interface AlleyStoreStatRepository extends JpaRepository<AlleyStoreStat, AlleyStoreStatId> {

    @Query("""
            select coalesce(sum(s.storeCount), 0)
            from AlleyStoreStat s
            where s.id.alleyCode = :alleyCode
              and s.id.categoryCode in :categoryCodes
              and s.id.quarter = (
                  select max(latest.id.quarter) from AlleyStoreStat latest
                  where latest.id.alleyCode = :alleyCode)
            """)
    long sumLatestStoreCount(@Param("alleyCode") String alleyCode,
            @Param("categoryCodes") Collection<String> categoryCodes);

    @Query("""
            select coalesce(sum(s.closeCount), 0)
            from AlleyStoreStat s
            where s.id.alleyCode = :alleyCode
              and s.id.categoryCode in :categoryCodes
              and s.id.quarter = (
                  select max(latest.id.quarter) from AlleyStoreStat latest
                  where latest.id.alleyCode = :alleyCode)
            """)
    long sumLatestCloseCount(@Param("alleyCode") String alleyCode,
            @Param("categoryCodes") Collection<String> categoryCodes);

    @Query("""
            select coalesce(sum(s.closeCount), 0)
            from AlleyStoreStat s
            where s.id.alleyCode = :alleyCode
              and s.id.quarter = (
                  select max(latest.id.quarter) from AlleyStoreStat latest
                  where latest.id.alleyCode = :alleyCode)
            """)
    long sumLatestCloseCountAllCategories(@Param("alleyCode") String alleyCode);

    @Query("""
            select new com.blockpick.alley.repository.AlleyStoreSum(
                s.id.alleyCode, sum(s.storeCount), sum(s.closeCount), sum(s.franchiseCount))
            from AlleyStoreStat s
            where s.id.quarter in :quarters and s.id.categoryCode in :categoryCodes
            group by s.id.alleyCode
            """)
    List<AlleyStoreSum> sumByAlley(@Param("quarters") Collection<String> quarters,
            @Param("categoryCodes") Collection<String> categoryCodes);

    @Query("""
            select new com.blockpick.alley.repository.AlleyStoreSum(
                s.id.alleyCode, sum(s.storeCount), sum(s.closeCount), sum(s.franchiseCount))
            from AlleyStoreStat s
            where s.id.quarter in :quarters
            group by s.id.alleyCode
            """)
    List<AlleyStoreSum> sumAllCategoriesByAlley(@Param("quarters") Collection<String> quarters);
}
