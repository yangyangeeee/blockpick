import type {
  AlleyDetail,
  AlleySafety,
  WeeklyAlleys,
  WeeklyRanking,
} from "../types/alley";
import type { Category } from "../types/survey";
import { SEARCHABLE_AREAS } from "../constants/areas";
import { assertOnline, getJson } from "./client";

export async function getAlleyDetail(
  alleyId: string,
  category: Category | null,
): Promise<AlleyDetail> {
  assertOnline();
  const query = category ? `?${new URLSearchParams({ category })}` : "";
  return getJson<AlleyDetail>(`/alleys/${encodeURIComponent(alleyId)}${query}`);
}

export async function getAlleySafety(alleyId: string): Promise<AlleySafety> {
  assertOnline();
  return getJson<AlleySafety>(`/alleys/${encodeURIComponent(alleyId)}/safety`);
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
