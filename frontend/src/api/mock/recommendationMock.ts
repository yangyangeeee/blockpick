import { findMockAlleysByArea, toMockRecommendation } from "./alleyMock";
import type { Area } from "../../types/area";
import type { Recommendation } from "../../types/recommendation";
import type { SurveyAnswers } from "../../types/survey";

// 백엔드 추천 API 연결 후 삭제
export const MOCK_RESPONSE_DELAY_MS = 4000;

const STORAGE_PREFIX = "blockpick:mock-recommendation:";
const COUNT_KEY = "blockpick:mock-recommendation-count";

export function readMockRecommendationCount(): number {
  try {
    const count = Number(localStorage.getItem(COUNT_KEY));
    return Number.isInteger(count) && count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

function countMockRecommendation() {
  try {
    localStorage.setItem(COUNT_KEY, String(readMockRecommendationCount() + 1));
  } catch {}
}

function buildAlleys(answers: SurveyAnswers, area: Area) {
  return findMockAlleysByArea(area).map((alley, index) =>
    toMockRecommendation(alley, index + 1, answers.category),
  );
}

export function saveMockRecommendation(answers: SurveyAnswers, area: Area) {
  const recommendation: Recommendation = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    conditions: answers,
    alleys: buildAlleys(answers, area),
  };
  try {
    sessionStorage.setItem(
      STORAGE_PREFIX + recommendation.id,
      JSON.stringify(recommendation),
    );
  } catch {}
  countMockRecommendation();
  return recommendation;
}

export function loadMockRecommendation(id: string): Recommendation | null {
  try {
    const saved = sessionStorage.getItem(STORAGE_PREFIX + id);
    return saved ? (JSON.parse(saved) as Recommendation) : null;
  } catch {
    return null;
  }
}

export function waitWithAbort(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export function clearMockRecommendations() {
  try {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(STORAGE_PREFIX))
      .forEach((key) => sessionStorage.removeItem(key));
    localStorage.removeItem(COUNT_KEY);
  } catch {}
}
