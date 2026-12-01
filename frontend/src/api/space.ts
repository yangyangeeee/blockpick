import type {
  BudgetEstimate,
  InquiryDraft,
  RealEstateAgent,
  SpaceOverview,
} from "../types/space";
import type { Budget, SurveyAnswers } from "../types/survey";
import { ApiError, assertOnline } from "./client";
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

export async function getSpaceOverview(
  alleyId: string,
  budget: Budget | null,
): Promise<SpaceOverview> {
  assertOnline();
  await waitWithAbort(MOCK_DELAY_MS);
  assertOnline();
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
  await waitWithAbort(MOCK_DELAY_MS);
  if (shouldFailAgents()) {
    throw new ApiError(BAD_GATEWAY_STATUS, "Kakao local search failed");
  }
  return loadMockAgents(alleyId) ?? [];
}

export async function createInquiryDraft(
  alleyName: string,
  answers: SurveyAnswers,
  estimate: BudgetEstimate | null,
  attempt: number,
): Promise<InquiryDraft> {
  assertOnline();
  await waitWithAbort(MOCK_DRAFT_DELAY_MS);
  return createMockInquiryDraft(alleyName, answers, estimate, attempt);
}
