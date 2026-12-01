import type {
  CreateRecommendationResponse,
  Recommendation,
} from "../types/recommendation";
import type { SurveyAnswers } from "../types/survey";
import { ApiError, assertOnline } from "./client";
import { readMockSession } from "./mock/authMock";
import {
  claimMockGuestRecommendations,
  fillMockReasons,
  listMockRecommendations,
  loadMockRecommendation,
  MOCK_RESPONSE_DELAY_MS,
  saveMockRecommendation,
  waitWithAbort,
} from "./mock/recommendationMock";

const NOT_FOUND_STATUS = 404;
const UNAUTHORIZED_STATUS = 401;
const MOCK_LOAD_DELAY_MS = 400;

export async function createRecommendation(
  answers: SurveyAnswers,
  signal?: AbortSignal,
): Promise<CreateRecommendationResponse> {
  if (!answers.area) {
    throw new Error("지역을 고르지 않은 상태로는 추천을 요청할 수 없어요");
  }
  assertOnline();
  await waitWithAbort(MOCK_RESPONSE_DELAY_MS, signal);
  assertOnline();
  const { id } = saveMockRecommendation(answers, answers.area);
  return { id };
}

export async function getRecommendation(id: string): Promise<Recommendation> {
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
  const recommendation = fillMockReasons(id);
  if (!recommendation) {
    throw new ApiError(NOT_FOUND_STATUS, `Recommendation ${id} not found`);
  }
  return recommendation;
}
