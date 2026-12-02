package com.blockpick.photo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.blockpick.photo.domain.AlleyLocation;
import com.blockpick.photo.domain.AlleyPhoto;

public interface AlleyPhotoRepository extends JpaRepository<AlleyPhoto, String> {

    @Query("""
            select new com.blockpick.photo.domain.AlleyLocation(a.code, a.lat, a.lng) from Alley a
            where not exists (select 1 from AlleyPhoto p where p.alleyCode = a.code)
            order by a.code
            """)
    List<AlleyLocation> findAlleysWithoutPhotoRow();
}
