import type { SurveyAnswers } from "../types/survey";
import { readJson, writeJson } from "./localStore";

const KEY_PREFIX = "blockpick:last-conditions";
const GUEST_OWNER = "guest";

function toStorageKey(userId: string | null): string {
  return `${KEY_PREFIX}:${userId ?? GUEST_OWNER}`;
}

function isSurveyAnswers(value: unknown): value is SurveyAnswers {
  return (
    typeof value === "object" &&
    value !== null &&
    "category" in value &&
    "priorities" in value &&
    Array.isArray(value.priorities)
  );
}

export function readLastConditions(
  userId: string | null,
): SurveyAnswers | null {
  return readJson(toStorageKey(userId), isSurveyAnswers, null);
}

export function writeLastConditions(
  userId: string | null,
  answers: SurveyAnswers,
) {
  writeJson(toStorageKey(userId), answers);
}

export function clearLastConditions(userId: string | null) {
  try {
    localStorage.removeItem(toStorageKey(userId));
  } catch {}
}

export function claimGuestConditions(userId: string) {
  const guestConditions = readLastConditions(null);
  if (!guestConditions) return;
  writeLastConditions(userId, guestConditions);
  clearLastConditions(null);
}
