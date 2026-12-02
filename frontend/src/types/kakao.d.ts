// 카카오 지도 SDK 중 위치 지도·로드뷰에 쓰는 부분만 선언
declare namespace kakao.maps {
  function load(callback: () => void): void;

  class LatLng {
    constructor(lat: number, lng: number);
  }

  interface MapOptions {
    center: LatLng;
    level: number;
    draggable?: boolean;
    scrollwheel?: boolean;
    disableDoubleClickZoom?: boolean;
  }

  class Map {
    constructor(container: HTMLElement, options: MapOptions);
    addControl(control: ZoomControl, position: ControlPosition): void;
  }

  class ZoomControl {}

  enum ControlPosition {
    RIGHT,
  }

  class Circle {
    constructor(options: {
      map: Map;
      center: LatLng;
      radius: number;
      strokeWeight: number;
      strokeColor: string;
      strokeOpacity: number;
      strokeStyle: "solid" | "dashed";
      fillColor: string;
      fillOpacity: number;
    });
  }

  class CustomOverlay {
    constructor(options: { map: Map; position: LatLng; content: HTMLElement });
  }

  class Roadview {
    constructor(container: HTMLElement);
    setPanoId(panoId: number, position: LatLng): void;
    relayout(): void;
  }

  class RoadviewClient {
    getNearestPanoId(
      position: LatLng,
      radius: number,
      callback: (panoId: number | null) => void,
    ): void;
  }
}

interface Window {
  kakao?: typeof kakao;
}
