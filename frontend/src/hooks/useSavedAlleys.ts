import { useState } from "react";
import { useNavigate } from "react-router";
import { SAVED_NOTICE, UNSAVED_NOTICE } from "../constants/saved";
import { ROUTE_PATHS } from "../routes/paths";
import { readSavedAlleys, writeSavedAlleys } from "../storage/savedAlleys";
import type { SavedAlley } from "../types/alley";
import useAuth from "./useAuth";
import useLoginRedirect from "./useLoginRedirect";
import useToast from "./useToast";

export type SaveTarget = Omit<SavedAlley, "savedAt">;

function useSavedAlleys() {
  const { user } = useAuth();
  const goToLogin = useLoginRedirect();
  const navigate = useNavigate();
  const showToast = useToast();
  const [savedAlleys, setSavedAlleys] = useState<SavedAlley[]>(() =>
    user ? readSavedAlleys(user.id) : [],
  );

  const isSaved = (alleyId: string) =>
    savedAlleys.some((alley) => alley.alleyId === alleyId);

  const toggleSaved = (target: SaveTarget): boolean | null => {
    if (!user) {
      goToLogin();
      return null;
    }
    const nowSaved = !isSaved(target.alleyId);
    const next = nowSaved
      ? [{ ...target, savedAt: new Date().toISOString() }, ...savedAlleys]
      : savedAlleys.filter((alley) => alley.alleyId !== target.alleyId);
    setSavedAlleys(next);
    writeSavedAlleys(user.id, next);
    showToast(
      nowSaved
        ? {
            message: SAVED_NOTICE,
            action: {
              label: "저장 목록",
              onClick: () => navigate(ROUTE_PATHS.saved),
            },
          }
        : UNSAVED_NOTICE,
    );
    return nowSaved;
  };

  return { savedAlleys, isSaved, toggleSaved };
}

export default useSavedAlleys;
