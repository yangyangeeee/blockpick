import { readJson, writeJson } from "../../storage/localStore";
import type { Area } from "../../types/area";
import type { Recommendation } from "../../types/recommendation";
import type { SurveyAnswers } from "../../types/survey";
import { findMockAlleysByArea, toMockRecommendation } from "./alleyMock";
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
  const ownerId = readMockSession()?.id ?? null;
  writeJson(STORAGE_KEY, [...readStored(), { ownerId, recommendation }]);
  return recommendation;
}

export function loadMockRecommendation(id: string): Recommendation | null {
  const found = readStored().find((item) => item.recommendation.id === id);
  return found?.recommendation ?? null;
}

export function listMockRecommendations(ownerId: string): Recommendation[] {
  return readStored()
    .filter((item) => item.ownerId === ownerId)
    .map((item) => item.recommendation)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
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
