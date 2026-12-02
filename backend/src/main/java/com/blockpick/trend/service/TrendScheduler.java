package com.blockpick.trend.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.core.annotation.Order;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.blockpick.trend.repository.AlleyTrendRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@Order(2)
@RequiredArgsConstructor
@EnableConfigurationProperties(TrendProperties.class)
public class TrendScheduler implements ApplicationRunner {

    private final TrendProperties trendProperties;
    private final TrendImportService trendImportService;
    private final AlleyTrendRepository alleyTrendRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (trendProperties.importOnStartup() && !hasLatestQuarter()) {
            importSafely();
        }
    }

    @Scheduled(cron = "${trend.import-cron}", zone = "Asia/Seoul")
    public void importMonthly() {
        importSafely();
    }

    private boolean hasLatestQuarter() {
        return alleyTrendRepository.existsByIdQuarter(trendImportService.latestDataQuarter().code());
    }

    private void importSafely() {
        try {
            trendImportService.importLatest();
        } catch (RuntimeException exception) {
            log.warn("골목 순위 계산 실패", exception);
        }
    }
}
