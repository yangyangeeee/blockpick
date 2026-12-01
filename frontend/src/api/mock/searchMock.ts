import { RESULT_TAG_COUNT } from "../../constants/search";
import type {
  PopularAlleys,
  RankChange,
  SearchAlley,
  SearchSort,
} from "../../types/search";
import type { Category } from "../../types/survey";
import { getWeekendAverage } from "../../utils/alley";
import {
  ALL_NAMED_ALLEYS,
  getWeekStartDate,
  toDailyFootTraffic,
} from "./alleyMock";
import type { MockAlley } from "./alleyMock";

const CATEGORY_SCORE_OFFSET: Record<Category, number> = {
  CAFE: 0,
  FOOD: -2,
  FASHION: -4,
  BEAUTY: -5,
  CRAFT: -3,
  ETC: -1,
};

const POPULAR_RANKING: { alleyId: string; change: RankChange }[] = [
  { alleyId: "mock-seongsu-yeonmujang", change: 0 },
  { alleyId: "mock-yeonnam-forest", change: 2 },
  { alleyId: "mock-mangwon-poeun", change: "NEW" },
  { alleyId: "mock-ikseon", change: -1 },
  { alleyId: "mock-euljiro-3ga", change: -1 },
];

function normalize(text: string): string {
  return text.replace(/\s/g, "").toLowerCase();
}

function matchesQuery(alley: MockAlley, query: string): boolean {
  return [alley.name, alley.address, ...alley.keywords].some((text) =>
    normalize(text).includes(query),
  );
}

function getFitScore(alley: MockAlley, category: Category | null): number {
  return alley.weeklyScore + (category ? CATEGORY_SCORE_OFFSET[category] : 0);
}

const SORTERS: Record<
  SearchSort,
  (category: Category | null) => (a: MockAlley, b: MockAlley) => number
> = {
  fit: (category) => (a, b) =>
    getFitScore(b, category) - getFitScore(a, category),
  footTraffic: () => (a, b) =>
    getWeekendAverage(toDailyFootTraffic(b)) -
    getWeekendAverage(toDailyFootTraffic(a)),
  rent: () => (a, b) => a.monthlyRent - b.monthlyRent,
  competition: () => (a, b) => a.cafeCount - b.cafeCount,
};

export function searchMockAlleys(
  rawQuery: string,
  category: Category | null,
  sort: SearchSort,
): SearchAlley[] {
  const query = normalize(rawQuery);
  if (!query) return [];
  return ALL_NAMED_ALLEYS.filter((alley) => matchesQuery(alley, query))
    .sort(SORTERS[sort](category))
    .map((alley) => ({
      alleyId: alley.alleyId,
      name: alley.name,
      address: alley.address,
      score: getFitScore(alley, category),
      tags: alley.keywords.slice(0, RESULT_TAG_COUNT),
      photoUrl: null,
    }));
}

export function loadMockPopularAlleys(): PopularAlleys {
  const alleys = POPULAR_RANKING.flatMap(({ alleyId, change }, index) => {
    const alley = ALL_NAMED_ALLEYS.find((a) => a.alleyId === alleyId);
    if (!alley) return [];
    return [
      {
        rank: index + 1,
        alleyId,
        name: alley.name,
        districtName: alley.address.split(" ")[0],
        change,
      },
    ];
  });
  return { baseDate: getWeekStartDate(new Date()), alleys };
}
