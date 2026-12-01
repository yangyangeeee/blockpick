import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const BACKEND_URL = "http://localhost:8080";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 브라우저는 같은 출처(5173)로 요청하고 Vite가 백엔드로 전달 → 개발 중 CORS 설정 불필요
    proxy: {
      "/api": BACKEND_URL,
    },
  },
});
