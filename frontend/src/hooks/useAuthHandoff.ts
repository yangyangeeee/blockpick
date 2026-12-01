import { useNavigate } from "react-router";
import { claimGuestRecommendations } from "../api/recommendations";
import { ROUTE_PATHS } from "../routes/paths";
import { claimGuestConditions } from "../storage/lastConditions";
import { takePendingSave } from "../storage/pendingSave";
import type { PendingSave } from "../storage/pendingSave";
import { readSavedAlleys, writeSavedAlleys } from "../storage/savedAlleys";
import useSavedToast from "./useSavedToast";
import useToast from "./useToast";

interface HandoffOptions {
  announceSave?: boolean;
}

function applyPendingSave(userId: string): PendingSave | null {
  const pending = takePendingSave();
  if (!pending) return null;
  const saved = readSavedAlleys(userId);
  if (!saved.some((alley) => alley.alleyId === pending.alleyId)) {
    const entry = { ...pending, savedAt: new Date().toISOString() };
    writeSavedAlleys(userId, [entry, ...saved]);
  }
  return pending;
}

function useAuthHandoff() {
  const navigate = useNavigate();
  const showToast = useToast();
  const showSavedToast = useSavedToast();

  return async (
    userId: string,
    { announceSave = true }: HandoffOptions = {},
  ): Promise<PendingSave | null> => {
    claimGuestConditions(userId);
    const movedCount = await claimGuestRecommendations();
    const pending = applyPendingSave(userId);

    if (pending && announceSave) {
      showSavedToast(true);
    } else if (movedCount > 0) {
      showToast({
        message: `로그인 전에 받은 추천 ${movedCount}건을 옮겼어요`,
        action: {
          label: "보기",
          onClick: () => navigate(ROUTE_PATHS.history),
        },
      });
    }
    return pending;
  };
}

export default useAuthHandoff;
