import type { SavedAlley } from "../types/alley";
import { readJson, writeJson } from "./localStore";

const STORAGE_KEY_PREFIX = "blockpick:saved-alleys:";

function isSavedAlleyList(value: unknown): value is SavedAlley[] {
  return Array.isArray(value);
}

export function readSavedAlleys(userId: string): SavedAlley[] {
  return readJson(STORAGE_KEY_PREFIX + userId, isSavedAlleyList, []);
}

export function writeSavedAlleys(userId: string, alleys: SavedAlley[]) {
  writeJson(STORAGE_KEY_PREFIX + userId, alleys);
}

export function removeSavedAlleys(userId: string) {
  try {
    localStorage.removeItem(STORAGE_KEY_PREFIX + userId);
  } catch {}
}
