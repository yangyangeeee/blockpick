import { useState } from "react";
import { readSavedAlleys, writeSavedAlleys } from "../storage/savedAlleys";
import type { SavedAlley } from "../types/alley";

export type SaveTarget = Omit<SavedAlley, "savedAt">;

function useSavedAlleys() {
  const [savedAlleys, setSavedAlleys] = useState<SavedAlley[]>(readSavedAlleys);

  const updateSavedAlleys = (next: SavedAlley[]) => {
    setSavedAlleys(next);
    writeSavedAlleys(next);
  };

  const isSaved = (alleyId: string) =>
    savedAlleys.some((alley) => alley.alleyId === alleyId);

  const toggleSaved = (target: SaveTarget): boolean => {
    if (isSaved(target.alleyId)) {
      updateSavedAlleys(
        savedAlleys.filter((alley) => alley.alleyId !== target.alleyId),
      );
      return false;
    }
    const saved = { ...target, savedAt: new Date().toISOString() };
    updateSavedAlleys([saved, ...savedAlleys]);
    return true;
  };

  return { savedAlleys, isSaved, toggleSaved };
}

export default useSavedAlleys;
