import type { SEARCH_SORT_VALUES, SEARCH_TABS } from "../constants/search";
import type { Area } from "./area";

export type SearchSort = (typeof SEARCH_SORT_VALUES)[number];

export type SearchTab = (typeof SEARCH_TABS)[number]["value"];

export type RankChange = number | "NEW";

export interface PopularAlley {
  rank: number;
  alleyId: string;
  name: string;
  districtName: string;
  change: RankChange;
}

export interface PopularAlleys {
  baseDate: string;
  alleys: PopularAlley[];
}

export interface SearchAlley {
  alleyId: string;
  name: string;
  address: string;
  score: number;
  tags: string[];
  photoUrl: string | null;
}

export interface SearchResult {
  alleys: SearchAlley[];
  areas: Area[];
}
