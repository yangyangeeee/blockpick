import { useEffect, useState } from "react";
import { getSavedScoreChanges } from "../api/saved";

function useSavedScoreChanges(alleyIds: string[]) {
  const [changes, setChanges] = useState<Record<string, number>>({});
  const idsKey = alleyIds.join(",");

  useEffect(() => {
    let ignore = false;
    const ids = idsKey ? idsKey.split(",") : [];

    getSavedScoreChanges(ids)
      .then((result) => {
        if (!ignore) setChanges(result);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, [idsKey]);

  return changes;
}

export default useSavedScoreChanges;
