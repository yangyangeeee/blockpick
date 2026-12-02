package com.blockpick.global.concurrent;

import java.util.function.Supplier;

/**
 * 같은 키의 작업을 한 번에 하나씩만 실행. 키마다 락을 만들면 메모리가 계속 늘어서,
 * 고정 개수의 락을 키 해시로 나눠 씀 (다른 키가 같은 락을 공유해 잠깐 기다릴 수는 있음).
 * 서버가 한 대일 때만 유효하고, 여러 대로 늘리면 DB 유니크 제약 등으로 바꿔야 함.
 */
public final class StripedLock {

    private static final int STRIPES = 64;

    private final Object[] locks = new Object[STRIPES];

    public StripedLock() {
        for (int index = 0; index < STRIPES; index++) {
            locks[index] = new Object();
        }
    }

    public <T> T withLock(Object key, Supplier<T> work) {
        synchronized (locks[Math.floorMod(key.hashCode(), STRIPES)]) {
            return work.get();
        }
    }
}
