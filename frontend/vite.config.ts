import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const BACKEND_URL = "http://localhost:8080";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 루트 .env를 같이 씀. 브라우저에는 VITE_로 시작하는 값만 노출됨
  envDir: "..",
  server: {
    // 브라우저는 같은 출처(5173)로 요청하고 Vite가 백엔드로 전달 → 개발 중 CORS 설정 불필요
    proxy: {
      "/api": BACKEND_URL,
    },
  },
});
