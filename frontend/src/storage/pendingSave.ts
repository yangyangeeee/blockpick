import type { SavedAlley } from "../types/alley";

const STORAGE_KEY = "blockpick:pending-save";

export type PendingSave = Omit<SavedAlley, "savedAt">;

export function writePendingSave(target: PendingSave) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(target));
  } catch {}
}

export function takePendingSave(): PendingSave | null {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as PendingSave) : null;
  } catch {
    return null;
  }
}

export function clearPendingSave() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
}
