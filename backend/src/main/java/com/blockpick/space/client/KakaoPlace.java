package com.blockpick.space.client;

public record KakaoPlace(
        String id,
        String name,
        int distanceMeters,
        String address,
        String phone,
        String placeUrl) {
}
