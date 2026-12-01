import { readJson, writeJson } from "../../storage/localStore";
import type { AuthUser, SignUpInput } from "../../types/auth";
import type { ProfileUpdate, UserSettings } from "../../types/user";

const ACCOUNTS_KEY = "blockpick:mock-accounts";
const SESSION_KEY = "blockpick:session";

export interface MockAccount extends SignUpInput {
  id: string;
  profile?: Omit<ProfileUpdate, "nickname">;
  settings?: UserSettings;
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

export function findMockAccount(id: string): MockAccount | null {
  return readAccounts().find((account) => account.id === id) ?? null;
}

export function updateMockAccount(
  id: string,
  patch: Partial<MockAccount>,
): MockAccount | null {
  const accounts = readAccounts();
  const target = accounts.find((account) => account.id === id);
  if (!target) return null;
  const updated = { ...target, ...patch };
  writeJson(
    ACCOUNTS_KEY,
    accounts.map((account) => (account.id === id ? updated : account)),
  );
  return updated;
}

export function deleteMockAccount(id: string) {
  writeJson(
    ACCOUNTS_KEY,
    readAccounts().filter((account) => account.id !== id),
  );
}

export function toMockAuthUser(account: MockAccount): AuthUser {
  return toAuthUser(account);
}

const RESET_REQUEST_KEY = "blockpick:mock-reset-request";

export function recordMockResetRequest(email: string) {
  try {
    sessionStorage.setItem(
      RESET_REQUEST_KEY,
      JSON.stringify({ email: normalizeEmail(email), at: Date.now() }),
    );
  } catch {}
}
