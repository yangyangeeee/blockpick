import { readJson, writeJson } from "./localStore";

const STORAGE_KEY = "blockpick:guest-recommendations";
const MAX_GUEST_RECOMMENDATIONS = 50;

function isIdList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((id) => typeof id === "string");
}

export function readGuestRecommendationIds(): string[] {
  return readJson(STORAGE_KEY, isIdList, []);
}

export function rememberGuestRecommendation(id: string) {
  const ids = readGuestRecommendationIds().filter((saved) => saved !== id);
  writeJson(STORAGE_KEY, [id, ...ids].slice(0, MAX_GUEST_RECOMMENDATIONS));
}

export function clearGuestRecommendations() {
  writeJson(STORAGE_KEY, []);
}
