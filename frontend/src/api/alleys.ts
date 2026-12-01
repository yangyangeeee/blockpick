import type { AlleyDetail, WeeklyAlleys } from "../types/alley";
import type { Category } from "../types/survey";
import { ApiError, assertOnline } from "./client";
import { loadMockAlleyDetail, loadMockWeeklyAlleys } from "./mock/alleyMock";
import { waitWithAbort } from "./mock/recommendationMock";

const MOCK_HOME_DELAY_MS = 700;
const MOCK_DETAIL_DELAY_MS = 400;

const NOT_FOUND_STATUS = 404;

export async function getAlleyDetail(
  alleyId: string,
  category: Category | null,
): Promise<AlleyDetail> {
  await waitWithAbort(MOCK_DETAIL_DELAY_MS);
  const detail = loadMockAlleyDetail(alleyId, category);
  if (!detail) {
    throw new ApiError(NOT_FOUND_STATUS, `Alley ${alleyId} not found`);
  }
  return detail;
}

export async function getWeeklyAlleys(): Promise<WeeklyAlleys> {
  assertOnline();
  await waitWithAbort(MOCK_HOME_DELAY_MS);
  assertOnline();
  return loadMockWeeklyAlleys();
}
