import { useEffect, useRef } from "react";
import { loadKakaoMaps } from "../../utils/kakaoMaps";
import styles from "./AlleyRoadview.module.css";

const NEAREST_PANO_RADIUS_M = 100;

interface AlleyRoadviewProps {
  appKey: string;
  lat: number;
  lng: number;
  label: string;
  onUnavailable: () => void;
}

function AlleyRoadview({
  appKey,
  lat,
  lng,
  label,
  onUnavailable,
}: AlleyRoadviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ignore = false;

    loadKakaoMaps(appKey)
      .then((sdk) => {
        const container = containerRef.current;
        if (ignore || !container) return;
        const position = new sdk.maps.LatLng(lat, lng);
        new sdk.maps.RoadviewClient().getNearestPanoId(
          position,
          NEAREST_PANO_RADIUS_M,
          (panoId) => {
            if (ignore) return;
            if (panoId === null) {
              onUnavailable();
              return;
            }
            new sdk.maps.Roadview(container).setPanoId(panoId, position);
          },
        );
      })
      .catch(() => {
        if (!ignore) onUnavailable();
      });

    return () => {
      ignore = true;
    };
  }, [appKey, lat, lng, onUnavailable]);

  return (
    <div
      ref={containerRef}
      className={styles.roadview}
      role="img"
      aria-label={`${label} 거리 로드뷰`}
    />
  );
}

export default AlleyRoadview;
