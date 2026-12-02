package com.blockpick.global.health;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "서버 상태")
@RestController
@RequestMapping("/api/health")
public class HealthController {

    private static final String STATUS_UP = "UP";

    @Operation(summary = "서버 상태 확인")
    @GetMapping
    public Map<String, String> health() {
        return Map.of("status", STATUS_UP);
    }
}
