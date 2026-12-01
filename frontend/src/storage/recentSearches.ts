import { readJson, writeJson } from "./localStore";

const STORAGE_KEY = "blockpick:recent-searches";

function isStringList(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

export function readRecentSearches(): string[] {
  return readJson(STORAGE_KEY, isStringList, []);
}

export function writeRecentSearches(keywords: string[]) {
  writeJson(STORAGE_KEY, keywords);
}
