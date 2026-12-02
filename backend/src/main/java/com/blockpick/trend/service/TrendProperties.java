package com.blockpick.trend.service;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "trend")
public record TrendProperties(boolean importOnStartup) {
}
