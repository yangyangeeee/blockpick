export const APP_VERSION = "1.0.0";

export const STARTUP_STAGES = [
  { value: "IDEA", label: "아이디어", title: "아이디어 단계" },
  { value: "PREPARING", label: "준비 중", title: "예비 창업자" },
  { value: "OPERATING", label: "운영 중", title: "운영 중인 사장님" },
] as const;

export const DEFAULT_STARTUP_STAGE = "PREPARING";

export const NOTIFICATION_SETTINGS = [
  {
    key: "recommendationAlert",
    label: "추천 결과 알림",
    description: "분석이 끝나면 알려드려요",
  },
  {
    key: "savedAlleyNews",
    label: "저장한 골목 소식",
    description: "유동인구·점수가 크게 바뀌면 알려드려요",
  },
  { key: "marketing", label: "이벤트 · 혜택 알림" },
] as const;

export const PRIVACY_SETTINGS = [
  {
    key: "location",
    label: "위치 정보 이용",
    description: "내 주변 골목을 추천할 때 사용해요",
  },
] as const;
