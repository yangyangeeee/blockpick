import type { PopularAlleys, SearchResult, SearchSort } from "../types/search";
import type { Category } from "../types/survey";
import { searchAreas } from "../utils/area";
import { loadMockPopularAlleys, searchMockAlleys } from "./mock/searchMock";

export async function getPopularAlleys(): Promise<PopularAlleys> {
  return loadMockPopularAlleys();
}

export async function searchAll(
  query: string,
  category: Category | null,
  sort: SearchSort,
): Promise<SearchResult> {
  return {
    alleys: searchMockAlleys(query, category, sort),
    areas: searchAreas(query),
  };
}
