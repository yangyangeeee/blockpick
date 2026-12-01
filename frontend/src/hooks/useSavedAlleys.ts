import { useState } from "react";
import { readSavedAlleys, writeSavedAlleys } from "../storage/savedAlleys";
import type { SavedAlley } from "../types/alley";
import useAuth from "./useAuth";
import useLoginPrompt from "./useLoginPrompt";
import useSavedToast from "./useSavedToast";

export type SaveTarget = Omit<SavedAlley, "savedAt">;

function useSavedAlleys() {
  const { user } = useAuth();
  const requestLoginToSave = useLoginPrompt();
  const showSavedToast = useSavedToast();
  const [savedAlleys, setSavedAlleys] = useState<SavedAlley[]>(() =>
    user ? readSavedAlleys(user.id) : [],
  );

  const isSaved = (alleyId: string) =>
    savedAlleys.some((alley) => alley.alleyId === alleyId);

  const toggleSaved = (target: SaveTarget) => {
    if (!user) {
      requestLoginToSave(target);
      return;
    }
    const nowSaved = !isSaved(target.alleyId);
    const next = nowSaved
      ? [{ ...target, savedAt: new Date().toISOString() }, ...savedAlleys]
      : savedAlleys.filter((alley) => alley.alleyId !== target.alleyId);
    setSavedAlleys(next);
    writeSavedAlleys(user.id, next);
    showSavedToast(nowSaved);
  };

  return { savedAlleys, isSaved, toggleSaved };
}

export default useSavedAlleys;
