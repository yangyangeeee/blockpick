import {
  clearGuestRecommendations,
  readGuestRecommendationIds,
} from "../storage/guestRecommendations";
import type {
  CreateRecommendationResponse,
  Recommendation,
} from "../types/recommendation";
import type { SurveyAnswers } from "../types/survey";
import { ApiError, assertOnline, getJson, postJson } from "./client";
import {
  fillMockReasons,
  loadMockRecommendation,
  waitWithAbort,
} from "./mock/recommendationMock";

const NOT_FOUND_STATUS = 404;
const MOCK_LOAD_DELAY_MS = 400;
const SERVER_ID_PATTERN = /^\d+$/;

interface ClaimResponse {
  claimedCount: number;
}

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

export function getRecommendationHistory(): Promise<Recommendation[]> {
  return getJson<Recommendation[]>("/me/recommendations");
}

export async function getLatestRecommendation(
  loggedIn: boolean,
): Promise<Recommendation | null> {
  if (loggedIn) {
    const [latest] = await getJson<Recommendation[]>(
      "/me/recommendations?limit=1",
    );
    return latest ?? null;
  }
  const [latestGuestId] = readGuestRecommendationIds();
  if (!latestGuestId) return null;
  return getRecommendation(latestGuestId).catch(() => null);
}

export async function claimGuestRecommendations(): Promise<number> {
  const ids = readGuestRecommendationIds();
  if (ids.length === 0) return 0;
  const { claimedCount } = await postJson<ClaimResponse>(
    "/me/recommendations/claim",
    { ids },
  );
  clearGuestRecommendations();
  return claimedCount;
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
