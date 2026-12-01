export const SEARCH_PLACEHOLDER = "골목, 동네, 업종 검색";

export const SEARCH_QUERY_PARAM = "q";
export const SEARCH_TAB_PARAM = "tab";
export const SEARCH_SORT_PARAM = "sort";

export const SEARCH_TABS = [
  { value: "all", label: "전체" },
  { value: "alley", label: "골목" },
  { value: "area", label: "지역" },
] as const;

export const SEARCH_SORT_VALUES = [
  "fit",
  "footTraffic",
  "rent",
  "competition",
] as const;

export const SEARCH_SORT_OPTIONS = [
  { value: "fit", label: "적합도순" },
  { value: "footTraffic", label: "유동인구 많은 순" },
  { value: "rent", label: "임대료 낮은 순" },
  { value: "competition", label: "경쟁 적은 순" },
] as const;

export const SEARCH_TOPICS = [
  "팝업 성지",
  "카페 거리",
  "임대료 낮은",
  "대학가",
  "주말 핫플",
  "조용한 골목",
];

export const MAX_RECENT_SEARCHES = 10;
export const AUTOCOMPLETE_ALLEY_LIMIT = 3;
export const AUTOCOMPLETE_AREA_LIMIT = 2;
export const RESULT_TAG_COUNT = 2;
