import type { AuthUser, SignUpInput } from "../types/auth";
import { getJson, postJson } from "./client";

interface SessionResponse {
  user: AuthUser | null;
}

interface EmailAvailability {
  available: boolean;
}

interface ResetTokenResponse {
  email: string;
}

export async function fetchSession(): Promise<AuthUser | null> {
  const { user } = await getJson<SessionResponse>("/auth/session");
  return user;
}

export async function checkEmailAvailable(email: string): Promise<boolean> {
  const params = new URLSearchParams({ email: email.trim() });
  const { available } = await getJson<EmailAvailability>(
    `/auth/email-availability?${params}`,
  );
  return available;
}

export function signUp(input: SignUpInput): Promise<AuthUser> {
  return postJson<AuthUser>("/auth/signup", {
    ...input,
    email: input.email.trim(),
  });
}

export function logIn(email: string, password: string): Promise<AuthUser> {
  return postJson<AuthUser>("/auth/login", { email: email.trim(), password });
}

export function logOut(): Promise<void> {
  return postJson<void>("/auth/logout");
}

export function requestPasswordReset(email: string): Promise<void> {
  return postJson<void>("/auth/password-reset", { email: email.trim() });
}

export async function verifyResetToken(token: string): Promise<string> {
  const { email } = await getJson<ResetTokenResponse>(
    `/auth/password-reset/${encodeURIComponent(token)}`,
  );
  return email;
}

export function resetPassword(token: string, password: string): Promise<void> {
  return postJson<void>(`/auth/password-reset/${encodeURIComponent(token)}`, {
    password,
  });
}
