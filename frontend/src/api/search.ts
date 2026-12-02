import type {
  PopularAlleys,
  SearchAlleys,
  SearchResult,
  SearchSort,
} from "../types/search";
import type { Category } from "../types/survey";
import { searchAreas } from "../utils/area";
import { getJson } from "./client";

const SORT_PARAMS: Record<SearchSort, string> = {
  fit: "FIT",
  footTraffic: "FOOT_TRAFFIC",
  rent: "RENT",
  competition: "COMPETITION",
};

export async function getPopularAlleys(): Promise<PopularAlleys> {
  return getJson<PopularAlleys>("/alleys/popular");
}

async function searchAlleys(
  query: string,
  category: Category | null,
  sort: SearchSort,
): Promise<SearchAlleys["alleys"]> {
  if (!query.trim()) return [];
  const params = new URLSearchParams({ q: query, sort: SORT_PARAMS[sort] });
  if (category) params.set("category", category);
  const result = await getJson<SearchAlleys>(`/alleys/search?${params}`);
  return result.alleys;
}

export async function searchAll(
  query: string,
  category: Category | null,
  sort: SearchSort,
): Promise<SearchResult> {
  return {
    alleys: await searchAlleys(query, category, sort),
    areas: searchAreas(query),
  };
}
