import { PRIORITY_VALUES } from "../constants/survey";
import type { Priority, SurveyAnswers } from "../types/survey";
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

function isPriority(value: unknown): value is Priority {
  return (PRIORITY_VALUES as readonly unknown[]).includes(value);
}

export function readLastConditions(
  userId: string | null,
): SurveyAnswers | null {
  const stored = readJson(toStorageKey(userId), isSurveyAnswers, null);
  if (!stored) return null;
  // 이름이 바뀐 예전 선택지(VIBE 등)는 빼고 복원
  return { ...stored, priorities: stored.priorities.filter(isPriority) };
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
