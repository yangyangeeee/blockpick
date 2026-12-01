export const ROUTE_PATHS = {
  home: "/",
  survey: "/survey",
  results: "/results",
  resultDetail: "/results/:recommendationId",
  alleyDetail: "/alleys/:alleyId",
  saved: "/saved",
  my: "/me",
  login: "/login",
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
