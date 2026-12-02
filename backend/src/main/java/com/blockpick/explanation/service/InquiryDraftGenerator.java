package com.blockpick.explanation.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import com.anthropic.client.AnthropicClient;
import com.anthropic.core.JsonValue;
import com.anthropic.models.messages.Message;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.StopReason;
import com.blockpick.explanation.client.LlmProperties;
import com.blockpick.explanation.domain.InquiryFacts;

// 부동산 문의 문자 초안. 짧은 글이라 구조화 출력 없이 텍스트로 받음
@Service
public class InquiryDraftGenerator {

    private static final String SYSTEM_PROMPT_PATH = "prompts/inquiry-system.md";
    private static final String FALLBACK_BETA = "server-side-fallback-2026-07-01";
    private static final String FALLBACK_MODE = "default";
    private static final long MAX_TOKENS = 1024;

    private final AnthropicClient anthropicClient;
    private final LlmProperties properties;
    private final String systemPrompt;

    public InquiryDraftGenerator(AnthropicClient anthropicClient, LlmProperties properties) {
        this.anthropicClient = anthropicClient;
        this.properties = properties;
        this.systemPrompt = readSystemPrompt();
    }

    public boolean isAvailable() {
        return properties.hasApiKey();
    }

    public String generate(InquiryFacts facts) {
        Message message = anthropicClient.messages().create(MessageCreateParams.builder()
                .model(properties.model())
                .maxTokens(MAX_TOKENS)
                .system(systemPrompt)
                .outputConfig(OutputConfig.builder()
                        .effort(OutputConfig.Effort.of(properties.effort()))
                        .build())
                .addUserMessage(toUserMessage(facts))
                .putAdditionalHeader("anthropic-beta", FALLBACK_BETA)
                .putAdditionalBodyProperty("fallbacks", JsonValue.from(FALLBACK_MODE))
                .build());
        if (message.stopReason().filter(StopReason.REFUSAL::equals).isPresent()) {
            throw new ReasonGenerationException("모델이 문의 문장 생성을 거절함");
        }
        String text = message.content().stream()
                .flatMap(block -> block.text().stream())
                .map(textBlock -> textBlock.text())
                .collect(Collectors.joining())
                .strip();
        if (text.isEmpty()) {
            throw new ReasonGenerationException("응답에 문의 문장이 없음");
        }
        return text;
    }

    static String toUserMessage(InquiryFacts facts) {
        return String.join("\n",
                "- 골목: " + facts.alleyName(),
                "- 업종: " + facts.categoryLabel(),
                "- 원하는 공간: " + facts.spaceDescription(),
                "- 입주 희망: " + facts.moveIn(),
                "- 버전: " + facts.version());
    }

    private static String readSystemPrompt() {
        try {
            return new ClassPathResource(SYSTEM_PROMPT_PATH).getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException exception) {
            throw new UncheckedIOException(exception);
        }
    }
}
