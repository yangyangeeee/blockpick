import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getSavedAlleys, saveAlley, unsaveAlley } from "../api/saved";
import useAuth from "../hooks/useAuth";
import type { SavedAlley } from "../types/alley";
import { SavedAlleysContext } from "./savedAlleysContext";
import type { SaveTarget } from "./savedAlleysContext";

interface SavedAlleysProviderProps {
  children: ReactNode;
}

interface OwnedList {
  userId: string | null;
  alleys: SavedAlley[];
}

function SavedAlleysProvider({ children }: SavedAlleysProviderProps) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [list, setList] = useState<OwnedList>({ userId: null, alleys: [] });
  const [version, setVersion] = useState(0);
  const savedAlleys = list.userId === userId ? list.alleys : [];

  useEffect(() => {
    if (!userId) return;
    let ignore = false;

    getSavedAlleys()
      .then((alleys) => {
        if (!ignore) setList({ userId, alleys });
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [userId, version]);

  const refresh = useCallback(() => setVersion((count) => count + 1), []);

  const updateAlleys = useCallback(
    (update: (alleys: SavedAlley[]) => SavedAlley[]) =>
      setList((current) => ({
        userId,
        alleys: update(current.userId === userId ? current.alleys : []),
      })),
    [userId],
  );

  const isSaved = (alleyId: string) =>
    savedAlleys.some((alley) => alley.alleyId === alleyId);

  const save = async (target: SaveTarget) => {
    const optimistic: SavedAlley = {
      ...target,
      savedAt: new Date().toISOString(),
    };
    updateAlleys((alleys) => [
      optimistic,
      ...alleys.filter((alley) => alley.alleyId !== target.alleyId),
    ]);
    try {
      const saved = await saveAlley(
        target.alleyId,
        target.score,
        target.scoreBasis,
      );
      updateAlleys((alleys) =>
        alleys.map((alley) =>
          alley.alleyId === saved.alleyId ? saved : alley,
        ),
      );
      return true;
    } catch {
      updateAlleys((alleys) =>
        alleys.filter((alley) => alley.alleyId !== target.alleyId),
      );
      return false;
    }
  };

  const remove = async (alleyId: string) => {
    const removed = savedAlleys.find((alley) => alley.alleyId === alleyId);
    updateAlleys((alleys) =>
      alleys.filter((alley) => alley.alleyId !== alleyId),
    );
    try {
      await unsaveAlley(alleyId);
      return true;
    } catch {
      if (removed) updateAlleys((alleys) => [removed, ...alleys]);
      return false;
    }
  };

  return (
    <SavedAlleysContext.Provider
      value={{ savedAlleys, isSaved, save, remove, refresh }}
    >
      {children}
    </SavedAlleysContext.Provider>
  );
}

export default SavedAlleysProvider;
