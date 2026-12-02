import { readJson, writeJson } from "../../storage/localStore";
import type { Recommendation } from "../../types/recommendation";
import { findMockReason } from "./alleyMock";

const STORAGE_KEY = "blockpick:mock-recommendations";

interface StoredRecommendation {
  ownerId: string | null;
  recommendation: Recommendation;
}

function isStoredList(value: unknown): value is StoredRecommendation[] {
  return Array.isArray(value);
}

function readStored(): StoredRecommendation[] {
  return readJson(STORAGE_KEY, isStoredList, []);
}

export function loadMockRecommendation(id: string): Recommendation | null {
  const found = readStored().find((item) => item.recommendation.id === id);
  return found?.recommendation ?? null;
}

export function fillMockReasons(id: string): Recommendation | null {
  const stored = readStored();
  const target = stored.find((item) => item.recommendation.id === id);
  if (!target) return null;
  target.recommendation.alleys = target.recommendation.alleys.map((alley) => ({
    ...alley,
    reason: alley.reason ?? findMockReason(alley.alleyId),
  }));
  writeJson(STORAGE_KEY, stored);
  return target.recommendation;
}

export function waitWithAbort(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}
