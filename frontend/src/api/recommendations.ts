import type {
  CreateRecommendationResponse,
  Recommendation,
} from "../types/recommendation";
import type { SurveyAnswers } from "../types/survey";
import { ApiError, assertOnline, getJson, postJson } from "./client";
import { readMockSession } from "./mock/authMock";
import {
  claimMockGuestRecommendations,
  fillMockReasons,
  listMockRecommendations,
  loadMockRecommendation,
  waitWithAbort,
} from "./mock/recommendationMock";

const NOT_FOUND_STATUS = 404;
const UNAUTHORIZED_STATUS = 401;
const MOCK_LOAD_DELAY_MS = 400;
const SERVER_ID_PATTERN = /^\d+$/;

function isServerRecommendationId(id: string): boolean {
  return SERVER_ID_PATTERN.test(id);
}

export async function createRecommendation(
  answers: SurveyAnswers,
  signal?: AbortSignal,
): Promise<CreateRecommendationResponse> {
  if (!answers.area) {
    throw new Error("지역을 고르지 않은 상태로는 추천을 요청할 수 없어요");
  }
  assertOnline();
  return postJson<CreateRecommendationResponse>(
    "/recommendations",
    answers,
    signal,
  );
}

export async function getRecommendation(id: string): Promise<Recommendation> {
  if (isServerRecommendationId(id)) {
    assertOnline();
    return getJson<Recommendation>(`/recommendations/${id}`);
  }
  await waitWithAbort(MOCK_LOAD_DELAY_MS);
  const recommendation = loadMockRecommendation(id);
  if (!recommendation) {
    throw new ApiError(NOT_FOUND_STATUS, `Recommendation ${id} not found`);
  }
  return recommendation;
}

export async function getRecommendationHistory(): Promise<Recommendation[]> {
  const session = readMockSession();
  if (!session) throw new ApiError(UNAUTHORIZED_STATUS, "Login required");
  return listMockRecommendations(session.id);
}

export async function getLatestRecommendation(): Promise<Recommendation | null> {
  const ownerId = readMockSession()?.id ?? null;
  return listMockRecommendations(ownerId)[0] ?? null;
}

export async function claimGuestRecommendations(): Promise<number> {
  const session = readMockSession();
  if (!session) throw new ApiError(UNAUTHORIZED_STATUS, "Login required");
  return claimMockGuestRecommendations(session.id);
}

export async function regenerateReasons(id: string): Promise<Recommendation> {
  assertOnline();
  if (isServerRecommendationId(id)) {
    return postJson<Recommendation>(`/recommendations/${id}/reasons`, {});
  }
  const recommendation = fillMockReasons(id);
  if (!recommendation) {
    throw new ApiError(NOT_FOUND_STATUS, `Recommendation ${id} not found`);
  }
  return recommendation;
}
