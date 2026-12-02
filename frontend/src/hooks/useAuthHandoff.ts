import { useNavigate } from "react-router";
import { claimGuestRecommendations } from "../api/recommendations";
import { saveAlley } from "../api/saved";
import { ROUTE_PATHS } from "../routes/paths";
import { claimGuestConditions } from "../storage/lastConditions";
import { takePendingSave } from "../storage/pendingSave";
import type { PendingSave } from "../storage/pendingSave";
import useSavedAlleys from "./useSavedAlleys";
import useSavedToast from "./useSavedToast";
import useToast from "./useToast";

interface HandoffOptions {
  announceSave?: boolean;
}

async function applyPendingSave(): Promise<PendingSave | null> {
  const pending = takePendingSave();
  if (!pending) return null;
  try {
    await saveAlley(pending.alleyId, pending.score, pending.scoreBasis);
    return pending;
  } catch {
    return null;
  }
}

function useAuthHandoff() {
  const navigate = useNavigate();
  const showToast = useToast();
  const showSavedToast = useSavedToast();
  const { refresh } = useSavedAlleys();

  return async (
    userId: string,
    { announceSave = true }: HandoffOptions = {},
  ): Promise<PendingSave | null> => {
    claimGuestConditions(userId);
    const [movedCount, pending] = await Promise.all([
      claimGuestRecommendations().catch(() => 0),
      applyPendingSave(),
    ]);
    if (pending) refresh();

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
