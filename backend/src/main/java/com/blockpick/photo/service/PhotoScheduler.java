package com.blockpick.photo.service;

import java.util.concurrent.atomic.AtomicBoolean;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.blockpick.photo.client.TourProperties;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

// 1,090곳 조회에 몇 분 걸려서 서버 시작을 막지 않도록 별도 스레드에서 실행
@Slf4j
@Component
@RequiredArgsConstructor
@EnableConfigurationProperties(TourProperties.class)
public class PhotoScheduler implements ApplicationRunner {

    private final TourProperties tourProperties;
    private final PhotoImportService photoImportService;
    private final AtomicBoolean running = new AtomicBoolean(false);

    @Override
    public void run(ApplicationArguments args) {
        if (tourProperties.importOnStartup()) {
            Thread.ofVirtual().name("photo-import").start(this::importSafely);
        }
    }

    @Scheduled(cron = "${tour.import-cron}", zone = "Asia/Seoul")
    public void importDaily() {
        importSafely();
    }

    private void importSafely() {
        if (!tourProperties.hasApiKey()) {
            log.warn("TOUR_API_KEY가 없어 골목 사진을 받지 않음");
            return;
        }
        if (!running.compareAndSet(false, true)) {
            return;
        }
        try {
            if (photoImportService.hasMissing()) {
                photoImportService.importMissing();
            }
        } catch (RuntimeException exception) {
            log.warn("골목 사진 조회 중단 (다음 실행 때 이어서 받음)", exception);
        } finally {
            running.set(false);
        }
    }
}
