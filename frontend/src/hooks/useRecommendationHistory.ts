import { useEffect, useState } from "react";
import { getRecommendationHistory } from "../api/recommendations";
import type { Recommendation } from "../types/recommendation";

type LoadState =
  | { status: "loading" }
  | { status: "success"; history: Recommendation[] }
  | { status: "error" };

function useRecommendationHistory() {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    getRecommendationHistory()
      .then((history) => {
        if (!ignore) setState({ status: "success", history });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, []);

  return state;
}

export default useRecommendationHistory;
