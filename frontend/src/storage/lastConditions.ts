import type { SurveyAnswers } from "../types/survey";
import { readJson, writeJson } from "./localStore";

const STORAGE_KEY = "blockpick:last-conditions";

function isSurveyAnswers(value: unknown): value is SurveyAnswers {
  return (
    typeof value === "object" &&
    value !== null &&
    "category" in value &&
    "priorities" in value &&
    Array.isArray(value.priorities)
  );
}

export function readLastConditions(): SurveyAnswers | null {
  return readJson(STORAGE_KEY, isSurveyAnswers, null);
}

export function writeLastConditions(answers: SurveyAnswers) {
  writeJson(STORAGE_KEY, answers);
}

export function clearLastConditions() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
