package com.blockpick.photo.service;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.photo.domain.AlleyPhoto;
import com.blockpick.photo.repository.AlleyPhotoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PhotoService {

    private final AlleyPhotoRepository alleyPhotoRepository;

    public Optional<AlleyPhoto> find(String alleyCode) {
        return alleyPhotoRepository.findById(alleyCode).filter(photo -> photo.getImageUrl() != null);
    }

    public Map<String, AlleyPhoto> findAll(Collection<String> alleyCodes) {
        return alleyPhotoRepository.findAllById(alleyCodes).stream()
                .filter(photo -> photo.getImageUrl() != null)
                .collect(Collectors.toMap(AlleyPhoto::getAlleyCode, Function.identity()));
    }
}
