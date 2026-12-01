import type {
  CreateRecommendationResponse,
  Recommendation,
} from "../types/recommendation";
import type { SurveyAnswers } from "../types/survey";
import { ApiError } from "./client";
import {
  loadMockRecommendation,
  MOCK_RESPONSE_DELAY_MS,
  saveMockRecommendation,
  waitWithAbort,
} from "./mock/recommendationMock";

const NOT_FOUND_STATUS = 404;

export async function createRecommendation(
  answers: SurveyAnswers,
  signal?: AbortSignal,
): Promise<CreateRecommendationResponse> {
  if (!answers.area) {
    throw new Error("지역을 고르지 않은 상태로는 추천을 요청할 수 없어요");
  }
  await waitWithAbort(MOCK_RESPONSE_DELAY_MS, signal);
  const { id } = saveMockRecommendation(answers, answers.area);
  return { id };
}

export async function getRecommendation(id: string): Promise<Recommendation> {
  const recommendation = loadMockRecommendation(id);
  if (!recommendation) {
    throw new ApiError(NOT_FOUND_STATUS, `Recommendation ${id} not found`);
  }
  return recommendation;
}
