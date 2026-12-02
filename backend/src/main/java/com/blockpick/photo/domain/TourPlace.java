package com.blockpick.photo.domain;

public record TourPlace(
        String title,
        String contentTypeId,
        String imageUrl,
        String thumbnailUrl,
        String licenseType,
        double distanceM) {

    public boolean hasImage() {
        return imageUrl != null && !imageUrl.isBlank();
    }
}
