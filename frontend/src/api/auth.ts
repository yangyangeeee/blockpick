import type { AuthUser, SignUpInput } from "../types/auth";
import { toResetPasswordPath } from "../routes/paths";
import { ApiError } from "./client";
import {
  createMockAccount,
  isMockEmailTaken,
  findMockResetEmail,
  issueMockResetToken,
  readMockSession,
  resetMockPassword,
  verifyMockAccount,
  writeMockSession,
} from "./mock/authMock";

const UNAUTHORIZED_STATUS = 401;
const CONFLICT_STATUS = 409;
const GONE_STATUS = 410;

export function getStoredSession(): AuthUser | null {
  return readMockSession();
}

export async function checkEmailAvailable(email: string): Promise<boolean> {
  return !isMockEmailTaken(email);
}

export async function signUp(input: SignUpInput): Promise<AuthUser> {
  if (isMockEmailTaken(input.email)) {
    throw new ApiError(CONFLICT_STATUS, "Email already registered");
  }
  const user = createMockAccount(input);
  writeMockSession(user);
  return user;
}

export async function logIn(
  email: string,
  password: string,
): Promise<AuthUser> {
  const user = verifyMockAccount(email, password);
  if (!user) {
    throw new ApiError(UNAUTHORIZED_STATUS, "Invalid email or password");
  }
  writeMockSession(user);
  return user;
}

export async function logOut(): Promise<void> {
  writeMockSession(null);
}

export async function requestPasswordReset(email: string): Promise<void> {
  const token = issueMockResetToken(email);
  if (token) {
    console.info(
      `[mock] 재설정 링크: ${location.origin}${toResetPasswordPath(token)}`,
    );
  }
}

export async function verifyResetToken(token: string): Promise<string> {
  const email = findMockResetEmail(token);
  if (!email) throw new ApiError(GONE_STATUS, "Reset link expired");
  return email;
}

export async function resetPassword(
  token: string,
  password: string,
): Promise<void> {
  if (!resetMockPassword(token, password)) {
    throw new ApiError(GONE_STATUS, "Reset link expired");
  }
}
