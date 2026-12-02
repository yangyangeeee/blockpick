import type { AlleyDetail, WeeklyAlleys, WeeklyRanking } from "../types/alley";
import type { Category } from "../types/survey";
import { SEARCHABLE_AREAS } from "../constants/areas";
import { ApiError, assertOnline, getJson } from "./client";
import { loadMockAlleyDetail } from "./mock/alleyMock";
import { waitWithAbort } from "./mock/recommendationMock";

const MOCK_DETAIL_DELAY_MS = 400;

const NOT_FOUND_STATUS = 404;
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
  return getJson<WeeklyAlleys>("/alleys/trending");
}

export async function getWeeklyRanking(
  category: Category | null,
  districtCode: string | null,
): Promise<WeeklyRanking> {
  assertOnline();
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (districtCode) params.set("district", districtCode);
  const query = params.size > 0 ? `?${params}` : "";
  return getJson<WeeklyRanking>(`/alleys/ranking${query}`);
}

export function getRankingDistricts() {
  return SEARCHABLE_AREAS.filter((area) => area.kind === "DISTRICT").map(
    (area) => ({ code: area.districtCode, name: area.name }),
  );
}
