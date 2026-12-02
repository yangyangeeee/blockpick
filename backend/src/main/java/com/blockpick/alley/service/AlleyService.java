package com.blockpick.alley.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.blockpick.alley.domain.Alley;
import com.blockpick.alley.dto.AlleyDetailResponse;
import com.blockpick.alley.dto.PopulationSummary;
import com.blockpick.alley.repository.AlleyPopulationRepository;
import com.blockpick.alley.repository.AlleyRepository;
import com.blockpick.global.exception.NotFoundException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AlleyService {

    static final String ALLEY_NOT_FOUND_MESSAGE = "골목을 찾을 수 없어요";

    private final AlleyRepository alleyRepository;
    private final AlleyPopulationRepository alleyPopulationRepository;

    public AlleyDetailResponse getAlley(String code) {
        Alley alley = alleyRepository.findById(code)
                .orElseThrow(() -> new NotFoundException(ALLEY_NOT_FOUND_MESSAGE));
        return AlleyDetailResponse.of(alley, findLatestPopulation(code));
    }

    private PopulationSummary findLatestPopulation(String alleyCode) {
        return alleyPopulationRepository.findFirstByIdAlleyCodeOrderByIdQuarterDesc(alleyCode)
                .map(PopulationSummary::from)
                .orElse(null);
    }
}
