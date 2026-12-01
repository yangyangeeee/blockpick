import type { AuthUser, SignUpInput } from "../types/auth";
import { ApiError } from "./client";
import {
  createMockAccount,
  isMockEmailTaken,
  readMockSession,
  recordMockResetRequest,
  verifyMockAccount,
  writeMockSession,
} from "./mock/authMock";

const UNAUTHORIZED_STATUS = 401;
const CONFLICT_STATUS = 409;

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
  recordMockResetRequest(email);
}
