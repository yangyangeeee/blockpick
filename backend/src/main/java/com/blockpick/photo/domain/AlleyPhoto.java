package com.blockpick.photo.domain;

import java.time.LocalDateTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "alley_photo")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AlleyPhoto {

    private static final String CREDIT_PREFIX = "한국관광공사 · ";
    private static final String INSECURE_SCHEME = "http://";
    private static final String SECURE_SCHEME = "https://";

    @Id
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 7)
    private String alleyCode;

    private String imageUrl;

    private String thumbnailUrl;

    @Column(length = 100)
    private String sourceTitle;

    @Column(length = 10)
    private String licenseType;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "distance_m")
    private Integer distanceM;

    @Column(nullable = false)
    private LocalDateTime fetchedAt;

    public static AlleyPhoto found(String alleyCode, TourPlace place, LocalDateTime fetchedAt) {
        AlleyPhoto photo = new AlleyPhoto();
        photo.alleyCode = alleyCode;
        photo.imageUrl = toHttps(place.imageUrl());
        photo.thumbnailUrl = place.thumbnailUrl() == null || place.thumbnailUrl().isBlank()
                ? photo.imageUrl
                : toHttps(place.thumbnailUrl());
        photo.sourceTitle = place.title();
        photo.licenseType = place.licenseType();
        photo.distanceM = (int) Math.round(place.distanceM());
        photo.fetchedAt = fetchedAt;
        return photo;
    }

    public static AlleyPhoto notFound(String alleyCode, LocalDateTime fetchedAt) {
        AlleyPhoto photo = new AlleyPhoto();
        photo.alleyCode = alleyCode;
        photo.fetchedAt = fetchedAt;
        return photo;
    }

    // https 페이지에서 http 이미지는 브라우저가 막을 수 있음
    private static String toHttps(String url) {
        return url.startsWith(INSECURE_SCHEME) ? SECURE_SCHEME + url.substring(INSECURE_SCHEME.length()) : url;
    }

    public String credit() {
        return imageUrl == null ? null : CREDIT_PREFIX + sourceTitle;
    }
}
