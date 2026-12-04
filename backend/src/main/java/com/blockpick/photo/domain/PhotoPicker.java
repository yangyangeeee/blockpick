package com.blockpick.photo.domain;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.function.Predicate;
import java.util.regex.Pattern;

public final class PhotoPicker {

    static final double NEAR_DISTANCE_M = 300;
    private static final Pattern STREET_TITLE =
            Pattern.compile("(길|거리|골목|시장|로데오|상점가|아케이드)(?=$|[\\s\\d(·,\\[])");
    private static final Pattern TRAIL_TITLE = Pattern.compile("둘레길|등산|자락길|트레킹|순례길|올레길");
    private static final String LODGING = "32";
    private static final Set<String> LANDMARK_TYPES = Set.of("12", "14", "15", "28");

    private static final List<Predicate<TourPlace>> TIERS = List.of(
            PhotoPicker::isStreetLike,
            place -> LANDMARK_TYPES.contains(place.contentTypeId()),
            place -> !LODGING.equals(place.contentTypeId()));

    private static final Comparator<TourPlace> NEAR_FIRST =
            Comparator.comparing((TourPlace place) -> place.distanceM() > NEAR_DISTANCE_M)
                    .thenComparingDouble(TourPlace::distanceM);

    private PhotoPicker() {
    }

    public static Optional<TourPlace> pick(List<TourPlace> places) {
        return pickByTier(places);
    }

    public static Optional<TourPlace> pickIncludingLodging(List<TourPlace> places) {
        return pickByTier(places).or(() -> nearest(places, place -> true));
    }

    private static Optional<TourPlace> pickByTier(List<TourPlace> places) {
        for (Predicate<TourPlace> tier : TIERS) {
            Optional<TourPlace> picked = nearest(places, tier);
            if (picked.isPresent()) {
                return picked;
            }
        }
        return Optional.empty();
    }

    private static Optional<TourPlace> nearest(List<TourPlace> places, Predicate<TourPlace> tier) {
        return places.stream()
                .filter(TourPlace::hasImage)
                .filter(tier)
                .min(NEAR_FIRST);
    }

    static boolean isStreetLike(TourPlace place) {
        String title = place.title();
        return !LODGING.equals(place.contentTypeId())
                && STREET_TITLE.matcher(title).find()
                && !TRAIL_TITLE.matcher(title).find();
    }
}
