import { readJson, writeJson } from "../../storage/localStore";
import type { Area } from "../../types/area";
import type {
  ConditionSuggestion,
  Recommendation,
} from "../../types/recommendation";
import type { SurveyAnswers } from "../../types/survey";
import {
  findMockAlleysByArea,
  findMockReason,
  toMockRecommendation,
} from "./alleyMock";
import { readMockSession } from "./authMock";

// 백엔드 추천 API 연결 후 삭제
export const MOCK_RESPONSE_DELAY_MS = 4000;

const STORAGE_KEY = "blockpick:mock-recommendations";

interface StoredRecommendation {
  ownerId: string | null;
  recommendation: Recommendation;
}

function isStoredList(value: unknown): value is StoredRecommendation[] {
  return Array.isArray(value);
}

function readStored(): StoredRecommendation[] {
  return readJson(STORAGE_KEY, isStoredList, []);
}

const FAIL_REASON_KEY = "blockpick:mock-fail-reason";

const NEIGHBOR_DISTRICTS: Record<string, string> = {
  "11110": "중구",
  "11140": "종로구",
  "11200": "광진구",
  "11440": "서대문구",
};

const WIDER_BUDGET_MATCHES = 4;
const WIDER_AREA_MATCHES = 3;

function shouldFailReason(): boolean {
  try {
    return localStorage.getItem(FAIL_REASON_KEY) === "1";
  } catch {
    return false;
  }
}

function hasNoMatch(answers: SurveyAnswers): boolean {
  return (
    answers.budget === "UNDER_10M" && answers.operationType === "PERMANENT"
  );
}

function buildSuggestions(area: Area): ConditionSuggestion[] {
  const neighbor = NEIGHBOR_DISTRICTS[area.districtCode] ?? "주변 구";
  return [
    { label: "예산을 1~3천만 원으로 넓히면", count: WIDER_BUDGET_MATCHES },
    {
      label: `지역을 ${area.districtName} + ${neighbor}로 넓히면`,
      count: WIDER_AREA_MATCHES,
    },
  ];
}

function buildAlleys(answers: SurveyAnswers, area: Area) {
  if (hasNoMatch(answers)) return [];
  const withReason = !shouldFailReason();
  return findMockAlleysByArea(area).map((alley, index) =>
    toMockRecommendation(alley, index + 1, answers, withReason),
  );
}

export function saveMockRecommendation(answers: SurveyAnswers, area: Area) {
  const recommendation: Recommendation = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    conditions: answers,
    alleys: buildAlleys(answers, area),
    suggestions: hasNoMatch(answers) ? buildSuggestions(area) : undefined,
  };
  const ownerId = readMockSession()?.id ?? null;
  writeJson(STORAGE_KEY, [...readStored(), { ownerId, recommendation }]);
  return recommendation;
}

export function loadMockRecommendation(id: string): Recommendation | null {
  const found = readStored().find((item) => item.recommendation.id === id);
  return found?.recommendation ?? null;
}

export function fillMockReasons(id: string): Recommendation | null {
  const stored = readStored();
  const target = stored.find((item) => item.recommendation.id === id);
  if (!target) return null;
  target.recommendation.alleys = target.recommendation.alleys.map((alley) => ({
    ...alley,
    reason: alley.reason ?? findMockReason(alley.alleyId),
  }));
  writeJson(STORAGE_KEY, stored);
  return target.recommendation;
}

export function listMockRecommendations(
  ownerId: string | null,
): Recommendation[] {
  return readStored()
    .filter((item) => item.ownerId === ownerId)
    .map((item) => item.recommendation)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function claimMockGuestRecommendations(ownerId: string): number {
  const stored = readStored();
  const guestItems = stored.filter((item) => item.ownerId === null);
  if (guestItems.length === 0) return 0;
  writeJson(
    STORAGE_KEY,
    stored.map((item) => (item.ownerId === null ? { ...item, ownerId } : item)),
  );
  return guestItems.length;
}

export function clearMockRecommendations(ownerId: string) {
  writeJson(
    STORAGE_KEY,
    readStored().filter((item) => item.ownerId !== ownerId),
  );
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
