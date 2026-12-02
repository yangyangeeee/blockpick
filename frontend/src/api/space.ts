import type {
  BudgetEstimate,
  InquiryDraft,
  RealEstateAgent,
  SpaceOverview,
} from "../types/space";
import type { Budget, Category, SurveyAnswers } from "../types/survey";
import { ApiError, assertOnline, getJson, postJson } from "./client";
import { waitWithAbort } from "./mock/recommendationMock";
import {
  createMockInquiryDraft,
  loadMockAgents,
  loadMockSpaceOverview,
  shouldFailAgents,
} from "./mock/spaceMock";

const MOCK_DELAY_MS = 400;
const MOCK_DRAFT_DELAY_MS = 900;
const NOT_FOUND_STATUS = 404;
const BAD_GATEWAY_STATUS = 502;
const MOCK_ALLEY_ID_PREFIX = "mock-";

function isMockAlley(alleyId: string): boolean {
  return alleyId.startsWith(MOCK_ALLEY_ID_PREFIX);
}

function alleyPath(alleyId: string): string {
  return `/alleys/${encodeURIComponent(alleyId)}`;
}

export async function getSpaceOverview(
  alleyId: string,
  budget: Budget | null,
  category: Category | null,
): Promise<SpaceOverview> {
  assertOnline();
  if (!isMockAlley(alleyId)) {
    const params = new URLSearchParams();
    if (budget) params.set("budget", budget);
    if (category) params.set("category", category);
    const query = params.size > 0 ? `?${params}` : "";
    return getJson<SpaceOverview>(`${alleyPath(alleyId)}/space${query}`);
  }
  await waitWithAbort(MOCK_DELAY_MS);
  const overview = loadMockSpaceOverview(alleyId, budget);
  if (!overview) {
    throw new ApiError(NOT_FOUND_STATUS, `Alley ${alleyId} not found`);
  }
  return overview;
}

export async function getNearbyAgents(
  alleyId: string,
): Promise<RealEstateAgent[]> {
  assertOnline();
  if (!isMockAlley(alleyId)) {
    return getJson<RealEstateAgent[]>(`${alleyPath(alleyId)}/agents`);
  }
  await waitWithAbort(MOCK_DELAY_MS);
  if (shouldFailAgents()) {
    throw new ApiError(BAD_GATEWAY_STATUS, "Kakao local search failed");
  }
  return loadMockAgents(alleyId) ?? [];
}

export async function createInquiryDraft(
  alleyId: string,
  alleyName: string,
  answers: SurveyAnswers,
  estimate: BudgetEstimate | null,
  attempt: number,
): Promise<InquiryDraft> {
  assertOnline();
  if (!isMockAlley(alleyId) && answers.category) {
    return postJson<InquiryDraft>(`${alleyPath(alleyId)}/inquiry-draft`, {
      category: answers.category,
      budget: answers.budget,
      attempt,
    });
  }
  await waitWithAbort(MOCK_DRAFT_DELAY_MS);
  return createMockInquiryDraft(alleyName, answers, estimate, attempt);
}
