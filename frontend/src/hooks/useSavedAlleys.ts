import { useContext } from "react";
import { SavedAlleysContext } from "../contexts/savedAlleysContext";
import type { SaveTarget } from "../contexts/savedAlleysContext";
import useAuth from "./useAuth";
import useLoginPrompt from "./useLoginPrompt";
import useSavedToast from "./useSavedToast";
import useToast from "./useToast";

export type { SaveTarget };

const SAVE_FAILED_NOTICE = "저장하지 못했어요. 잠시 후 다시 시도해 주세요";

function useSavedAlleys() {
  const context = useContext(SavedAlleysContext);
  if (!context) {
    throw new Error(
      "useSavedAlleys는 SavedAlleysProvider 안에서만 쓸 수 있어요",
    );
  }
  const { user } = useAuth();
  const requestLoginToSave = useLoginPrompt();
  const showSavedToast = useSavedToast();
  const showToast = useToast();
  const { savedAlleys, isSaved, save, remove, refresh } = context;

  const toggleSaved = async (target: SaveTarget) => {
    if (!user) {
      requestLoginToSave(target);
      return;
    }
    const nowSaved = !isSaved(target.alleyId);
    const succeeded = nowSaved
      ? await save(target)
      : await remove(target.alleyId);
    if (succeeded) {
      showSavedToast(nowSaved);
    } else {
      showToast({ message: SAVE_FAILED_NOTICE, type: "error" });
    }
  };

  return { savedAlleys, isSaved, toggleSaved, refresh };
}

export default useSavedAlleys;
