import { useCallback, useEffect, useRef, useState } from "react";
import { loadKakaoMaps } from "../../utils/kakaoMaps";
import styles from "./AlleyLocationMap.module.css";

const AREA_FILL_OPACITY = 0.14;
const AREA_STROKE_OPACITY = 0.9;
const AREA_STROKE_WEIGHT = 2;
// 상권 반경이 클수록 한 단계 넓게 (카카오 지도 레벨: 숫자가 클수록 넓음)
const WIDE_AREA_RADIUS_M = 220;
const DEFAULT_LEVEL = 4;
const WIDE_LEVEL = 5;

interface LiveMapProps {
  appKey: string;
  lat: number;
  lng: number;
  areaM2: number | null;
}

interface AlleyLocationMapProps {
  appKey: string | null;
  lat?: number;
  lng?: number;
  areaM2: number | null;
}

function readAccentColor(): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue("--accent")
    .trim();
}

function radiusOf(areaM2: number | null): number | null {
  return areaM2 ? Math.sqrt(areaM2 / Math.PI) : null;
}

function LocationIllustration() {
  return (
    <div className={styles.map} aria-hidden="true">
      <span className={`${styles.road} ${styles.mainStreet}`} />
      <span className={`${styles.road} ${styles.avenue}`} />
      <span className={`${styles.road} ${styles.diagonal}`} />
      <span className={`${styles.road} ${styles.sideStreet}`} />
      <span className={`${styles.road} ${styles.alleyway}`} />
      <span className={`${styles.road} ${styles.backStreet}`} />
      <span className={styles.area} />
      <span className={styles.pin} />
    </div>
  );
}

function LiveMap({
  appKey,
  lat,
  lng,
  areaM2,
  onFail,
}: LiveMapProps & { onFail: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ignore = false;

    loadKakaoMaps(appKey)
      .then((sdk) => {
        const container = containerRef.current;
        if (ignore || !container) return;
        const center = new sdk.maps.LatLng(lat, lng);
        const radius = radiusOf(areaM2);
        const map = new sdk.maps.Map(container, {
          center,
          level:
            radius && radius > WIDE_AREA_RADIUS_M ? WIDE_LEVEL : DEFAULT_LEVEL,
          // 페이지를 스크롤하다 지도가 확대되지 않도록 휠은 끄고 버튼으로만 확대
          scrollwheel: false,
        });
        map.addControl(
          new sdk.maps.ZoomControl(),
          sdk.maps.ControlPosition.RIGHT,
        );
        if (radius) {
          const accent = readAccentColor();
          new sdk.maps.Circle({
            map,
            center,
            radius,
            strokeWeight: AREA_STROKE_WEIGHT,
            strokeColor: accent,
            strokeOpacity: AREA_STROKE_OPACITY,
            strokeStyle: "dashed",
            fillColor: accent,
            fillOpacity: AREA_FILL_OPACITY,
          });
        }
        const pin = document.createElement("span");
        pin.className = styles.livePin;
        new sdk.maps.CustomOverlay({ map, position: center, content: pin });
      })
      .catch(() => {
        if (!ignore) onFail();
      });

    return () => {
      ignore = true;
    };
  }, [appKey, lat, lng, areaM2, onFail]);

  return <div ref={containerRef} className={styles.map} />;
}

function AlleyLocationMap({ appKey, lat, lng, areaM2 }: AlleyLocationMapProps) {
  const [failed, setFailed] = useState(false);
  const handleFail = useCallback(() => setFailed(true), []);

  if (!appKey || lat === undefined || lng === undefined || failed) {
    return <LocationIllustration />;
  }
  return (
    <LiveMap
      appKey={appKey}
      lat={lat}
      lng={lng}
      areaM2={areaM2}
      onFail={handleFail}
    />
  );
}

export default AlleyLocationMap;
