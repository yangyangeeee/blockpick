const SDK_URL = "https://dapi.kakao.com/v2/maps/sdk.js";

let sdkPromise: Promise<typeof kakao> | null = null;

export function getKakaoJsKey(): string | null {
  return import.meta.env.VITE_KAKAO_JS_KEY || null;
}

function injectScript(appKey: string): Promise<typeof kakao> {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${SDK_URL}?appkey=${encodeURIComponent(appKey)}&autoload=false`;
    script.async = true;
    script.onload = () => {
      const sdk = window.kakao;
      if (!sdk) {
        reject(new Error("Kakao SDK missing after load"));
        return;
      }
      sdk.maps.load(() => resolve(sdk));
    };
    script.onerror = () => reject(new Error("Kakao SDK failed to load"));
    document.head.appendChild(script);
  });
}

// 여러 화면에서 불러도 스크립트는 한 번만 넣음
export function loadKakaoMaps(appKey: string): Promise<typeof kakao> {
  if (!sdkPromise) {
    sdkPromise = injectScript(appKey).catch((error: unknown) => {
      sdkPromise = null;
      throw error;
    });
  }
  return sdkPromise;
}
