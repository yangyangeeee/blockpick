package com.blockpick.photo.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.blockpick.photo.client.TourClient;
import com.blockpick.photo.domain.AlleyLocation;
import com.blockpick.photo.domain.AlleyPhoto;
import com.blockpick.photo.domain.PhotoPicker;
import com.blockpick.photo.repository.AlleyPhotoRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class PhotoImportService {

    private final AlleyPhotoRepository alleyPhotoRepository;
    private final TourClient tourClient;

    public boolean hasMissing() {
        return !alleyPhotoRepository.findAlleysWithoutPhotoRow().isEmpty();
    }

    // 개발 계정은 하루 호출 한도가 있어 실패하면 멈추고, 다음 실행 때 남은 골목부터 이어서 받음
    public void importMissing() {
        List<AlleyLocation> locations = alleyPhotoRepository.findAlleysWithoutPhotoRow();
        int found = 0;
        int done = 0;
        try {
            for (AlleyLocation location : locations) {
                AlleyPhoto photo = PhotoPicker.pick(tourClient.findNearby(location.lat(), location.lng()))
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
}
