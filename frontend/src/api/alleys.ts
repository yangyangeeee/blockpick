import type { AlleyDetail, WeeklyAlleys } from "../types/alley";
import type { Category } from "../types/survey";
import { ApiError } from "./client";
import { loadMockAlleyDetail, loadMockWeeklyAlleys } from "./mock/alleyMock";

const NOT_FOUND_STATUS = 404;

export async function getAlleyDetail(
  alleyId: string,
  category: Category | null,
): Promise<AlleyDetail> {
  const detail = loadMockAlleyDetail(alleyId, category);
  if (!detail) {
    throw new ApiError(NOT_FOUND_STATUS, `Alley ${alleyId} not found`);
  }
  return detail;
}

export async function getWeeklyAlleys(): Promise<WeeklyAlleys> {
  return loadMockWeeklyAlleys();
}
