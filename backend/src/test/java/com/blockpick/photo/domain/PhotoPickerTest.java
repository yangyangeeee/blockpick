package com.blockpick.photo.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class PhotoPickerTest {

    @ParameterizedTest
    @ValueSource(strings = {"망리단길", "경의선숲길 연남 구간", "익선동 한옥거리", "용두동 쭈꾸미골목", "광장시장",
            "삼성동시장", "명동 로데오", "소월길(남산)"})
    @DisplayName("길·거리·골목·시장으로 끝나는 장소는 거리 사진")
    void streetLike(String title) {
        assertThat(PhotoPicker.isStreetLike(place(title, "12", 100))).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"올리브영 신풍역점", "LG전자 베스트샵 염리점", "길동생태공원", "길음역", "골목식당",
            "[서울둘레길 13코스] 안양", "북한산 등산로 입구"})
    @DisplayName("가게·역·공원·등산로는 거리 사진이 아님")
    void notStreetLike(String title) {
        assertThat(PhotoPicker.isStreetLike(place(title, "38", 100))).isFalse();
    }

    @Test
    @DisplayName("거리 사진 중 300m 안을 먼저, 그 안에서는 가까운 순")
    void prefersNearStreet() {
        List<TourPlace> places = List.of(
                place("올리브영 연남점", "38", 20),
                place("먼 시장", "38", 450),
                place("연남동 카페거리", "12", 280),
                place("동진시장", "38", 120));

        assertThat(PhotoPicker.pick(places)).map(TourPlace::title).contains("동진시장");
    }

    @Test
    @DisplayName("300m 안에 거리 사진이 없으면 500m 안의 거리 사진")
    void fallsBackToFarStreet() {
        List<TourPlace> places = List.of(
                place("올리브영 연남점", "38", 20),
                place("망원시장", "38", 450));

        assertThat(PhotoPicker.pick(places)).map(TourPlace::title).contains("망원시장");
    }

    @Test
    @DisplayName("거리 사진이 없으면 관광지·문화시설, 그다음 가게·식당 순")
    void fallsBackByTier() {
        List<TourPlace> withLandmark = List.of(
                place("올리브영 연남점", "38", 20),
                place("연남동 주민센터 갤러리", "14", 400));
        List<TourPlace> shopsOnly = List.of(
                place("올리브영 연남점", "38", 120),
                place("연남 칼국수", "39", 60));

        assertThat(PhotoPicker.pick(withLandmark)).map(TourPlace::title).contains("연남동 주민센터 갤러리");
        assertThat(PhotoPicker.pick(shopsOnly)).map(TourPlace::title).contains("연남 칼국수");
    }

    @Test
    @DisplayName("사진이 없는 장소는 고르지 않고, 숙박은 넓은 반경에서만 씀")
    void lodgingOnlyForFallback() {
        List<TourPlace> lodging = List.of(place("명동거리 게스트하우스 거리", "32", 10));

        assertThat(PhotoPicker.pick(List.of(new TourPlace("망원시장", "38", "", "", "Type1", 10)))).isEmpty();
        assertThat(PhotoPicker.pick(lodging)).isEmpty();
        assertThat(PhotoPicker.pickIncludingLodging(lodging)).isPresent();
    }

    @Test
    @DisplayName("http 이미지 주소는 https로 저장")
    void storesHttps() {
        AlleyPhoto photo = AlleyPhoto.found("3110562",
                new TourPlace("망리단길", "12", "http://img/a.jpg", "http://img/b.jpg", "Type3", 10), null);

        assertThat(photo.getImageUrl()).isEqualTo("https://img/a.jpg");
        assertThat(photo.getThumbnailUrl()).isEqualTo("https://img/b.jpg");
    }

    @Test
    @DisplayName("출처 표기는 '한국관광공사 · 장소명', 썸네일이 없으면 원본을 씀")
    void creditAndThumbnailFallback() {
        AlleyPhoto photo = AlleyPhoto.found("3110562",
                new TourPlace("망리단길", "12", "https://img/a.jpg", "", "Type3", 42.2), null);

        assertThat(photo.credit()).isEqualTo("한국관광공사 · 망리단길");
        assertThat(photo.getThumbnailUrl()).isEqualTo("https://img/a.jpg");
        assertThat(photo.getDistanceM()).isEqualTo(42);
        assertThat(AlleyPhoto.notFound("3110562", null).credit()).isNull();
    }

    private TourPlace place(String title, String contentTypeId, double distanceM) {
        return new TourPlace(title, contentTypeId, "https://img/" + title, "https://thumb/" + title, "Type1",
                distanceM);
    }
}
