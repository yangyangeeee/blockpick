package com.blockpick.explanation.service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import com.anthropic.client.AnthropicClient;
import com.anthropic.core.JsonValue;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.StopReason;
import com.anthropic.models.messages.StructuredMessage;
import com.anthropic.models.messages.StructuredMessageCreateParams;
import com.anthropic.models.messages.StructuredOutputConfig;
import com.blockpick.explanation.client.LlmProperties;
import com.blockpick.explanation.domain.ReasonBatch;
import com.blockpick.explanation.domain.ReasonRequest;

@Service
public class ReasonGenerator {

    private static final String SYSTEM_PROMPT_PATH = "prompts/reason-system.md";
    private static final String FALLBACK_BETA = "server-side-fallback-2026-07-01";
    private static final String FALLBACK_MODE = "default";

    private final AnthropicClient anthropicClient;
    private final LlmProperties properties;
    private final String systemPrompt;

    public ReasonGenerator(AnthropicClient anthropicClient, LlmProperties properties) {
        this.anthropicClient = anthropicClient;
        this.properties = properties;
        this.systemPrompt = readSystemPrompt();
    }

    public boolean isAvailable() {
        return properties.hasApiKey();
    }

    public List<ReasonBatch.AlleyReason> generate(ReasonRequest request) {
        StructuredMessage<ReasonBatch> response = anthropicClient.messages().create(buildParams(request));
        if (response.stopReason().filter(StopReason.REFUSAL::equals).isPresent()) {
            throw new ReasonGenerationException("모델이 설명 생성을 거절함");
        }
        return response.content().stream()
                .flatMap(block -> block.text().stream())
                .findFirst()
                .map(textBlock -> textBlock.text().alleys())
                .orElseThrow(() -> new ReasonGenerationException("응답에 설명이 없음"));
    }

    private StructuredMessageCreateParams<ReasonBatch> buildParams(ReasonRequest request) {
        return MessageCreateParams.builder()
                .model(properties.model())
                .maxTokens(properties.maxTokens())
                .system(systemPrompt)
                .outputConfig(StructuredOutputConfig.<ReasonBatch>builder()
                        .effort(OutputConfig.Effort.of(properties.effort()))
                        .format(ReasonBatch.class)
                        .build())
                .addUserMessage(toUserMessage(request))
                .putAdditionalHeader("anthropic-beta", FALLBACK_BETA)
                .putAdditionalBodyProperty("fallbacks", JsonValue.from(FALLBACK_MODE))
                .build();
    }

    static String toUserMessage(ReasonRequest request) {
        String conditions = request.conditions().stream()
                .map(line -> "- " + line)
                .collect(Collectors.joining("\n"));
        String alleys = request.alleys().stream()
                .map(ReasonGenerator::toAlleyBlock)
                .collect(Collectors.joining("\n\n"));
        return "사용자 조건\n" + conditions + "\n\n추천 골목\n\n" + alleys;
    }

    private static String toAlleyBlock(ReasonRequest.ReasonAlley alley) {
        String facts = alley.facts().stream()
                .map(fact -> "- " + fact)
                .collect(Collectors.joining("\n"));
        return alley.rank() + "위 " + alley.name() + " (alleyId: " + alley.alleyId() + ", 적합도 "
                + alley.score() + "점)\n" + facts;
    }

    private static String readSystemPrompt() {
        try {
            return new ClassPathResource(SYSTEM_PROMPT_PATH).getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException exception) {
            throw new UncheckedIOException(exception);
        }
    }
}
