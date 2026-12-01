import { readJson, writeJson } from "../../storage/localStore";
import type { AuthUser, SignUpInput } from "../../types/auth";

const ACCOUNTS_KEY = "blockpick:mock-accounts";
const SESSION_KEY = "blockpick:session";

interface MockAccount extends SignUpInput {
  id: string;
}

function isList(value: unknown): value is MockAccount[] {
  return Array.isArray(value);
}

function isAuthUser(value: unknown): value is AuthUser {
  return typeof value === "object" && value !== null && "id" in value;
}

function readAccounts(): MockAccount[] {
  return readJson(ACCOUNTS_KEY, isList, []);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toAuthUser({ id, email, nickname }: MockAccount): AuthUser {
  return { id, email, nickname };
}

export function isMockEmailTaken(email: string): boolean {
  return readAccounts().some(
    (account) => account.email === normalizeEmail(email),
  );
}

export function createMockAccount(input: SignUpInput): AuthUser {
  const account: MockAccount = {
    ...input,
    id: crypto.randomUUID(),
    email: normalizeEmail(input.email),
    nickname: input.nickname.trim(),
  };
  writeJson(ACCOUNTS_KEY, [...readAccounts(), account]);
  return toAuthUser(account);
}

export function verifyMockAccount(
  email: string,
  password: string,
): AuthUser | null {
  const account = readAccounts().find(
    (a) => a.email === normalizeEmail(email) && a.password === password,
  );
  return account ? toAuthUser(account) : null;
}

export function readMockSession(): AuthUser | null {
  return readJson(SESSION_KEY, isAuthUser, null);
}

export function writeMockSession(user: AuthUser | null) {
  writeJson(SESSION_KEY, user);
}
