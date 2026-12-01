import type { SavedAlley } from "../types/alley";
import { readJson, writeJson } from "./localStore";

const STORAGE_KEY = "blockpick:saved-alleys";

function isSavedAlleyList(value: unknown): value is SavedAlley[] {
  return Array.isArray(value);
}

export function readSavedAlleys(): SavedAlley[] {
  return readJson(STORAGE_KEY, isSavedAlleyList, []);
}

export function writeSavedAlleys(alleys: SavedAlley[]) {
  writeJson(STORAGE_KEY, alleys);
}
