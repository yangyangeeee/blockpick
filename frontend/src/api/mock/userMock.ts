import type { MyProfile } from "../../types/user";

const RECOMMENDATION_COUNT_KEY = "blockpick:mock-recommendation-count";

const MOCK_USER = {
  nickname: "서윤",
  initials: "SY",
  stage: "예비 창업자",
};

function readRecommendationCount(): number {
  try {
    const count = Number(localStorage.getItem(RECOMMENDATION_COUNT_KEY));
    return Number.isInteger(count) && count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

export function countMockRecommendation() {
  try {
    localStorage.setItem(
      RECOMMENDATION_COUNT_KEY,
      String(readRecommendationCount() + 1),
    );
  } catch {}
}

export function loadMockProfile(): MyProfile {
  return {
    ...MOCK_USER,
    recommendationCount: readRecommendationCount(),
    inquiryCount: 0,
  };
}
