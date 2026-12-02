package com.blockpick.rent.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.blockpick.rent.client.RoneProperties;
import com.blockpick.rent.repository.DistrictRentStatRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@Order(1)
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
