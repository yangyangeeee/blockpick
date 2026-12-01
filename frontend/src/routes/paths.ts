export const ROUTE_PATHS = {
  home: "/",
  survey: "/survey",
  results: "/results",
  resultDetail: "/results/:recommendationId",
  alleyDetail: "/alleys/:alleyId",
  saved: "/saved",
  my: "/mypage",
  login: "/login",
  search: "/search",
} as const;

export function toResultPath(recommendationId: string): string {
  return `/results/${recommendationId}`;
}

export const RECOMMENDATION_PARAM = "recommendation";

export function toAlleyDetailPath(
  alleyId: string,
  recommendationId?: string,
): string {
  const path = `/alleys/${alleyId}`;
  if (!recommendationId) return path;
  const params = new URLSearchParams({
    [RECOMMENDATION_PARAM]: recommendationId,
  });
  return `${path}?${params}`;
}

export function toSurveyConfirmPath(): string {
  return `${ROUTE_PATHS.survey}?step=confirm`;
}

export const SURVEY_AREA_PARAM = "area";

export function toSurveyWithAreaPath(areaId: string): string {
  const params = new URLSearchParams({ [SURVEY_AREA_PARAM]: areaId });
  return `${ROUTE_PATHS.survey}?${params}`;
}
