package com.blockpick.rent.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.blockpick.rent.client.RoneProperties;
import com.blockpick.rent.repository.DistrictRentStatRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * 시세가 비어 있으면 서버 시작 때 한 번 받고, 이후 매월 확인.
 * R-ONE은 분기 단위로 공표해서 매월 받아도 같은 분기면 덮어쓰기만 함.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class RentStatScheduler implements ApplicationRunner {

    private final RoneProperties roneProperties;
    private final RentStatImportService rentStatImportService;
    private final DistrictRentStatRepository districtRentStatRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (roneProperties.importOnStartup() && districtRentStatRepository.count() == 0) {
            importSafely();
        }
    }

    @Scheduled(cron = "${rone.import-cron}", zone = "Asia/Seoul")
    public void importMonthly() {
        importSafely();
    }

    // 외부 API 장애로 서버가 뜨지 못하면 안 되므로 실패는 로그만 남김
    private void importSafely() {
        if (!roneProperties.hasApiKey()) {
            log.warn("RONE_API_KEY가 없어 임대 시세를 받지 않음");
            return;
        }
        try {
            rentStatImportService.importLatest();
        } catch (RuntimeException exception) {
            log.warn("R-ONE 임대 시세 수집 실패", exception);
        }
    }
}
