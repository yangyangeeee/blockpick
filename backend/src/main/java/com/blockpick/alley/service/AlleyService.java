package com.blockpick.alley.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.domain.AlleyPopulation;
import com.blockpick.alley.domain.BusinessCategory;
import com.blockpick.alley.dto.AlleyDetailResponse;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.alley.repository.AlleyRepository;
import com.blockpick.alley.repository.AlleyStoreStatRepository;
import com.blockpick.global.exception.NotFoundException;
import com.blockpick.photo.service.PhotoService;
import com.blockpick.trend.service.TrendService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AlleyService {

    static final String ALLEY_NOT_FOUND_MESSAGE = "골목을 찾을 수 없어요";

    private final AlleyRepository alleyRepository;
    private final AlleyPopulationRepository alleyPopulationRepository;
    private final AlleyStoreStatRepository alleyStoreStatRepository;
    private final TrendService trendService;
    private final PhotoService photoService;

    public AlleyDetailResponse getAlleyDetail(String code, BusinessCategory category) {
        Alley alley = alleyRepository.findById(code)
                .orElseThrow(() -> new NotFoundException(ALLEY_NOT_FOUND_MESSAGE));
        return AlleyDetailResponse.of(alley, findLatestPopulation(code), countCompetitors(code, category),
                trendService.scoreOf(code, category), photoService.find(code).orElse(null));
    }

    private AlleyPopulation findLatestPopulation(String alleyCode) {
        return alleyPopulationRepository.findFirstByIdAlleyCodeOrderByIdQuarterDesc(alleyCode)
                .orElse(null);
    }

    private Integer countCompetitors(String alleyCode, BusinessCategory category) {
        if (category == null || !category.hasStoreCategories()) {
            return null;
        }
        long count = alleyStoreStatRepository.sumLatestStoreCount(alleyCode, category.getStoreCategoryCodes());
        return Math.toIntExact(count);
    }
}
