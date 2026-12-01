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

export function toAlleyDetailPath(alleyId: string): string {
  return `/alleys/${alleyId}`;
}
