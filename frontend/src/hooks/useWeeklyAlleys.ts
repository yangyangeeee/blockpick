import { useEffect, useState } from "react";
import { getWeeklyAlleys } from "../api/alleys";
import type { WeeklyAlleys } from "../types/alley";

type LoadState =
  | { status: "loading" }
  | { status: "success"; weekly: WeeklyAlleys }
  | { status: "error" };

function useWeeklyAlleys() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;

    getWeeklyAlleys()
      .then((weekly) => {
        if (!ignore) setState({ status: "success", weekly });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  };

  return { state, retry };
}

export default useWeeklyAlleys;
