package com.blockpick.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

@Configuration
public class OpenApiConfig {

    private static final String TITLE = "BlockPick API";
    private static final String VERSION = "v1";
    private static final String DESCRIPTION = "서울시 골목 상권 창업 적합도 추천 서비스 API";

    @Bean
    public OpenAPI blockpickOpenApi() {
        return new OpenAPI().info(new Info()
                .title(TITLE)
                .version(VERSION)
                .description(DESCRIPTION));
    }
}
