import { useEffect, useState } from "react";
import { getLatestRecommendation } from "../api/recommendations";
import type { Recommendation } from "../types/recommendation";

type LatestState =
  | { status: "loading" }
  | { status: "success"; recommendation: Recommendation | null };

function useLatestRecommendation() {
  const [state, setState] = useState<LatestState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    getLatestRecommendation().then((recommendation) => {
      if (!ignore) setState({ status: "success", recommendation });
    });

    return () => {
      ignore = true;
    };
  }, []);

  return state;
}

export default useLatestRecommendation;
