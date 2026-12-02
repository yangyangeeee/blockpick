package com.blockpick.saved.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.repository.AlleyRepository;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.global.exception.UnauthorizedException;
import com.blockpick.photo.domain.AlleyPhoto;
import com.blockpick.photo.service.PhotoService;
import com.blockpick.saved.domain.SavedAlley;
import com.blockpick.saved.domain.SavedAlleyId;
import com.blockpick.saved.dto.SaveAlleyRequest;
import com.blockpick.saved.dto.SavedAlleyResponse;
import com.blockpick.saved.repository.SavedAlleyRepository;
import com.blockpick.trend.service.TrendService;
import com.blockpick.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SavedAlleyService {

    static final String ALLEY_NOT_FOUND_MESSAGE = "골목을 찾을 수 없어요";
    static final String ACCOUNT_GONE_MESSAGE = "로그인 정보가 만료됐어요. 다시 로그인해 주세요";
    private static final String ADDRESS_SEPARATOR = " ";
    private static final int NO_CHANGE = 0;

    private final SavedAlleyRepository savedAlleyRepository;
    private final AlleyRepository alleyRepository;
    private final UserRepository userRepository;
    private final PhotoService photoService;
    private final TrendService trendService;

    public List<SavedAlleyResponse> list(Long userId) {
        List<SavedAlley> saved = savedAlleyRepository.findAllByUserId(userId);
        List<String> codes = saved.stream().map(item -> item.getAlley().getCode()).toList();
        Map<String, AlleyPhoto> photos = photoService.findAll(codes);
        Map<String, Integer> changes = trendService.scoreChanges(codes);
        return saved.stream()
                .map(item -> toResponse(item, photos.get(item.getAlley().getCode()),
                        changes.getOrDefault(item.getAlley().getCode(), NO_CHANGE)))
                .toList();
    }

    @Transactional
    public SavedAlleyResponse save(Long userId, String alleyCode, SaveAlleyRequest request) {
        if (!userRepository.existsById(userId)) {
            throw new UnauthorizedException(ACCOUNT_GONE_MESSAGE);
        }
        Alley alley = alleyRepository.findById(alleyCode)
                .orElseThrow(() -> new NotFoundException(ALLEY_NOT_FOUND_MESSAGE));
        SavedAlley saved = savedAlleyRepository.findById(new SavedAlleyId(userId, alleyCode))
                .map(existing -> {
                    existing.updateScore(request.score(), request.scoreBasisOrDefault());
                    return existing;
                })
                .orElseGet(() -> insert(userId, alley, request));
        Map<String, Integer> changes = trendService.scoreChanges(List.of(alleyCode));
        return toResponse(saved, photoService.find(alleyCode).orElse(null),
                changes.getOrDefault(alleyCode, NO_CHANGE));
    }

    @Transactional
    public void remove(Long userId, String alleyCode) {
        savedAlleyRepository.deleteById(new SavedAlleyId(userId, alleyCode));
    }

    private SavedAlley insert(Long userId, Alley alley, SaveAlleyRequest request) {
        try {
            return savedAlleyRepository.saveAndFlush(SavedAlley.of(userId, alley, request.score(),
                    request.scoreBasisOrDefault(), LocalDateTime.now()));
        } catch (DataIntegrityViolationException exception) {
            return savedAlleyRepository.findById(new SavedAlleyId(userId, alley.getCode())).orElseThrow();
        }
    }

    private SavedAlleyResponse toResponse(SavedAlley saved, AlleyPhoto photo, int scoreChange) {
        Alley alley = saved.getAlley();
        return new SavedAlleyResponse(
                alley.getCode(),
                alley.getDisplayName(),
                alley.getGuName() + ADDRESS_SEPARATOR + alley.getDongName(),
                saved.getScore(),
                saved.getScoreBasis(),
                photo == null ? null : photo.getThumbnailUrl(),
                saved.getCreatedAt(),
                scoreChange);
    }
}
