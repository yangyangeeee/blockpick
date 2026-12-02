import { useEffect, useState } from "react";
import { isNetworkError } from "../api/client";
import { getSpaceOverview } from "../api/space";
import type { SpaceOverview } from "../types/space";
import type { Budget, Category } from "../types/survey";

type LoadState =
  | { status: "loading" }
  | { status: "success"; overview: SpaceOverview }
  | { status: "error"; offline: boolean };

function useSpaceOverview(
  alleyId: string,
  budget: Budget | null,
  category: Category | null,
) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;

    getSpaceOverview(alleyId, budget, category)
      .then((overview) => {
        if (!ignore) setState({ status: "success", overview });
      })
      .catch((error: unknown) => {
        if (!ignore)
          setState({ status: "error", offline: isNetworkError(error) });
      });

    return () => {
      ignore = true;
    };
  }, [alleyId, budget, category, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  };

  return { state, retry };
}

export default useSpaceOverview;
