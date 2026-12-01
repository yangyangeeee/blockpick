import type { MyProfile } from "../../types/user";

const RECOMMENDATION_COUNT_KEY = "blockpick:mock-recommendation-count";

const DEFAULT_STAGE = "예비 창업자";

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
    stage: DEFAULT_STAGE,
    recommendationCount: readRecommendationCount(),
    inquiryCount: 0,
  };
}
