package com.blockpick.rent;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.blockpick.rent.client.RoneProperties;

@Configuration
@EnableScheduling
@EnableConfigurationProperties(RoneProperties.class)
public class RentConfig {
}
