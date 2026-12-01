export const ROUTE_PATHS = {
  home: "/",
  survey: "/survey",
  results: "/results",
  resultDetail: "/results/:recommendationId",
  alleyDetail: "/alleys/:alleyId",
  saved: "/saved",
  my: "/mypage",
  login: "/login",
  signup: "/signup",
  signupComplete: "/signup/complete",
  forgotPassword: "/forgot-password",
  search: "/search",
  history: "/history",
  settings: "/settings",
  settingsProfile: "/settings/profile",
  settingsPassword: "/settings/password",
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

export const LOGIN_REDIRECT_PARAM = "redirect";

export function toLoginPath(redirectTo?: string): string {
  if (!redirectTo) return ROUTE_PATHS.login;
  const params = new URLSearchParams({ [LOGIN_REDIRECT_PARAM]: redirectTo });
  return `${ROUTE_PATHS.login}?${params}`;
}

export function isSafeRedirect(path: string | null): path is string {
  return Boolean(path?.startsWith("/") && !path.startsWith("//"));
}

export function toAreaBrowsePath(): string {
  return `${ROUTE_PATHS.search}?tab=area`;
}
