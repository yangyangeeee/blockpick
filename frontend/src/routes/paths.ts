export const ROUTE_PATHS = {
  home: "/",
  survey: "/survey",
  results: "/results",
  alleyDetail: "/alleys/:alleyId",
  saved: "/saved",
  my: "/me",
  login: "/login",
} as const;

export function toAlleyDetailPath(alleyId: string): string {
  return `/alleys/${alleyId}`;
}
