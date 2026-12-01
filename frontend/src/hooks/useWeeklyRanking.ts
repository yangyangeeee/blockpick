import { useEffect, useState } from "react";
import { getWeeklyRanking } from "../api/alleys";
import type { WeeklyRanking } from "../types/alley";
import type { Category } from "../types/survey";

type LoadState =
  | { status: "loading" }
  | { status: "success"; ranking: WeeklyRanking }
  | { status: "error" };

function useWeeklyRanking(
  category: Category | null,
  districtCode: string | null,
) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const filterKey = `${category}|${districtCode}|${attempt}`;
  const [loadedKey, setLoadedKey] = useState(filterKey);

  if (loadedKey !== filterKey) {
    setLoadedKey(filterKey);
    setState({ status: "loading" });
  }

  useEffect(() => {
    let ignore = false;

    getWeeklyRanking(category, districtCode)
      .then((ranking) => {
        if (!ignore) setState({ status: "success", ranking });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [category, districtCode, attempt]);

  const retry = () => setAttempt((count) => count + 1);

  return { state, retry };
}

export default useWeeklyRanking;
