package com.blockpick.recommendation.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

final class ConditionHasher {

    private static final String ALGORITHM = "SHA-256";

    private ConditionHasher() {
    }

    static String sha256(String text) {
        try {
            byte[] digest = MessageDigest.getInstance(ALGORITHM).digest(text.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(ALGORITHM + "를 지원하지 않는 JVM", exception);
        }
    }
}
