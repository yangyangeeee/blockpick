package com.blockpick.photo.domain;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * 골목 풍경이 보이는 사진 고르기. 이름이 길·거리·골목·시장 등으로 끝나는 장소만 쓰고
 * (가게·체인점 사진 제외), 300m 안을 먼저 본 뒤 가까운 순.
 */
public final class PhotoPicker {

    static final double NEAR_DISTANCE_M = 300;
    // "망리단길", "경의선숲길 연남 구간", "광장시장(먹자골목)"은 통과, "길동", "길음역", "골목식당"은 제외
    private static final Pattern STREET_TITLE =
            Pattern.compile("(길|거리|골목|시장|로데오|상점가|아케이드)(?=$|[\\s\\d(·,\\[])");
    private static final Pattern TRAIL_TITLE = Pattern.compile("둘레길|등산|자락길|트레킹|순례길|올레길");
    private static final String LODGING = "32";

    private PhotoPicker() {
    }

    public static Optional<TourPlace> pick(List<TourPlace> places) {
        return places.stream()
                .filter(TourPlace::hasImage)
                .filter(place -> !LODGING.equals(place.contentTypeId()))
                .filter(PhotoPicker::isStreetLike)
                .min(Comparator.comparing((TourPlace place) -> place.distanceM() > NEAR_DISTANCE_M)
                        .thenComparingDouble(TourPlace::distanceM));
    }

    static boolean isStreetLike(TourPlace place) {
        String title = place.title();
        return STREET_TITLE.matcher(title).find() && !TRAIL_TITLE.matcher(title).find();
    }
}
