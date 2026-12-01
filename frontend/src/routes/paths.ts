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
  resetPassword: "/reset-password",
  search: "/search",
  ranking: "/ranking",
  space: "/space",
  spaceDetail: "/space/:alleyId",
  history: "/history",
  settings: "/settings",
  settingsProfile: "/settings/profile",
  settingsPassword: "/settings/password",
} as const;

export function toResultPath(recommendationId: string): string {
  return `/results/${recommendationId}`;
}

export function toSpacePath(alleyId: string): string {
  return `/space/${alleyId}`;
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

function withRedirect(path: string, redirectTo?: string | null): string {
  if (!redirectTo) return path;
  const params = new URLSearchParams({ [LOGIN_REDIRECT_PARAM]: redirectTo });
  return `${path}?${params}`;
}

export function toLoginPath(redirectTo?: string | null): string {
  return withRedirect(ROUTE_PATHS.login, redirectTo);
}

export function toSignupPath(redirectTo?: string | null): string {
  return withRedirect(ROUTE_PATHS.signup, redirectTo);
}

export function toSignupCompletePath(redirectTo?: string | null): string {
  return withRedirect(ROUTE_PATHS.signupComplete, redirectTo);
}

export function isSafeRedirect(path: string | null): path is string {
  return Boolean(path?.startsWith("/") && !path.startsWith("//"));
}

export function readSafeRedirect(searchParams: URLSearchParams): string | null {
  const raw = searchParams.get(LOGIN_REDIRECT_PARAM);
  return isSafeRedirect(raw) ? raw : null;
}

export const RESET_TOKEN_PARAM = "token";

export function toResetPasswordPath(token: string): string {
  const params = new URLSearchParams({ [RESET_TOKEN_PARAM]: token });
  return `${ROUTE_PATHS.resetPassword}?${params}`;
}

export function toAreaBrowsePath(): string {
  return `${ROUTE_PATHS.search}?tab=area`;
}
