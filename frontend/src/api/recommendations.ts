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

const NOT_FOUND_STATUS = 404;
const SERVER_ID_PATTERN = /^\d+$/;

interface ClaimResponse {
  claimedCount: number;
}

// 서버 연동 전 이 브라우저에 만들어진 예전 ID(UUID)는 서버에 없으므로 바로 404로 처리
function assertServerId(id: string) {
  if (!SERVER_ID_PATTERN.test(id)) {
    throw new ApiError(NOT_FOUND_STATUS, `Recommendation ${id} not found`);
  }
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
  assertServerId(id);
  assertOnline();
  return getJson<Recommendation>(`/recommendations/${id}`);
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
  assertServerId(id);
  assertOnline();
  return postJson<Recommendation>(`/recommendations/${id}/reasons`, {});
}
