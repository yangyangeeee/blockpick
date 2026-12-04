package com.blockpick.photo.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.blockpick.photo.client.TourClient;
import com.blockpick.photo.client.TourProperties;
import com.blockpick.photo.domain.AlleyLocation;
import com.blockpick.photo.domain.AlleyPhoto;
import com.blockpick.photo.domain.PhotoPicker;
import com.blockpick.photo.domain.TourPlace;
import com.blockpick.photo.repository.AlleyPhotoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class PhotoImportService {

    private final AlleyPhotoRepository alleyPhotoRepository;
    private final TourClient tourClient;
    private final TourProperties tourProperties;

    public boolean hasMissing() {
        return !alleyPhotoRepository.findAlleysWithoutPhotoRow().isEmpty();
    }

    public void importMissing() {
        List<AlleyLocation> locations = alleyPhotoRepository.findAlleysWithoutPhotoRow();
        int found = 0;
        int done = 0;
        try {
            for (AlleyLocation location : locations) {
                AlleyPhoto photo = pickPhoto(location)
                        .map(place -> AlleyPhoto.found(location.alleyCode(), place, LocalDateTime.now()))
                        .orElseGet(() -> AlleyPhoto.notFound(location.alleyCode(), LocalDateTime.now()));
                alleyPhotoRepository.save(photo);
                done++;
                if (photo.getImageUrl() != null) {
                    found++;
                }
            }
        } finally {
            log.info("골목 사진 조회 {}/{}곳, 사진 찾음 {}곳", done, locations.size(), found);
        }
    }

    private Optional<TourPlace> pickPhoto(AlleyLocation location) {
        return PhotoPicker.pick(tourClient.findNearby(location.lat(), location.lng(), tourProperties.radiusM()))
                .or(() -> PhotoPicker.pickIncludingLodging(
                        tourClient.findNearby(location.lat(), location.lng(), tourProperties.fallbackRadiusM())));
    }
}
