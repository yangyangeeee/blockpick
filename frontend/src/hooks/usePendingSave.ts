import { takePendingSave } from "../storage/pendingSave";
import { readSavedAlleys, writeSavedAlleys } from "../storage/savedAlleys";
import useSavedToast from "./useSavedToast";

function usePendingSave() {
  const showSavedToast = useSavedToast();

  return (userId: string) => {
    const pending = takePendingSave();
    if (!pending) return;
    const saved = readSavedAlleys(userId);
    if (!saved.some((alley) => alley.alleyId === pending.alleyId)) {
      const entry = { ...pending, savedAt: new Date().toISOString() };
      writeSavedAlleys(userId, [entry, ...saved]);
    }
    showSavedToast(true);
  };
}

export default usePendingSave;
