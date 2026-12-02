package com.blockpick.explanation.client;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;

@Configuration
@EnableConfigurationProperties(LlmProperties.class)
public class ClaudeClientConfig {

    private static final int MAX_RETRIES = 1;

    @Bean
    public AnthropicClient anthropicClient(LlmProperties properties) {
        return AnthropicOkHttpClient.builder()
                .apiKey(properties.hasApiKey() ? properties.apiKey() : "")
                .timeout(properties.timeout())
                .maxRetries(MAX_RETRIES)
                .build();
    }
}
