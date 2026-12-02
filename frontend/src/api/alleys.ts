import type { AlleyDetail, WeeklyAlleys, WeeklyRanking } from "../types/alley";
import type { Category } from "../types/survey";
import { ApiError, assertOnline, getJson } from "./client";
import {
  listMockRankingDistricts,
  loadMockAlleyDetail,
  loadMockWeeklyAlleys,
  loadMockWeeklyRanking,
} from "./mock/alleyMock";
import { waitWithAbort } from "./mock/recommendationMock";

const MOCK_HOME_DELAY_MS = 700;
const MOCK_DETAIL_DELAY_MS = 400;

const NOT_FOUND_STATUS = 404;
// 목록 API가 실제로 바뀌기 전까지 목 목록에서 들어오는 ID
const MOCK_ALLEY_ID_PREFIX = "mock-";

async function getMockAlleyDetail(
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

export async function getAlleyDetail(
  alleyId: string,
  category: Category | null,
): Promise<AlleyDetail> {
  if (alleyId.startsWith(MOCK_ALLEY_ID_PREFIX)) {
    return getMockAlleyDetail(alleyId, category);
  }
  assertOnline();
  const query = category ? `?${new URLSearchParams({ category })}` : "";
  return getJson<AlleyDetail>(`/alleys/${encodeURIComponent(alleyId)}${query}`);
}

export async function getWeeklyAlleys(): Promise<WeeklyAlleys> {
  assertOnline();
  await waitWithAbort(MOCK_HOME_DELAY_MS);
  assertOnline();
  return loadMockWeeklyAlleys();
}

export async function getWeeklyRanking(
  category: Category | null,
  districtCode: string | null,
): Promise<WeeklyRanking> {
  assertOnline();
  await waitWithAbort(MOCK_DETAIL_DELAY_MS);
  assertOnline();
  return loadMockWeeklyRanking(category, districtCode);
}

export function getRankingDistricts() {
  return listMockRankingDistricts();
}
