package com.blockpick.saved.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.blockpick.saved.domain.SavedAlley;
import com.blockpick.saved.domain.SavedAlleyId;

public interface SavedAlleyRepository extends JpaRepository<SavedAlley, SavedAlleyId> {

    @Query("""
            select s from SavedAlley s join fetch s.alley
            where s.id.userId = :userId
            order by s.createdAt desc
            """)
    List<SavedAlley> findAllByUserId(@Param("userId") Long userId);
}
