import { useEffect, useState } from "react";
import { getLatestRecommendation } from "../api/recommendations";

type LatestState =
  | { status: "loading" }
  | { status: "success"; recommendationId: string | null };

function useLatestRecommendation() {
  const [state, setState] = useState<LatestState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    getLatestRecommendation().then((latest) => {
      if (!ignore) {
        setState({ status: "success", recommendationId: latest?.id ?? null });
      }
    });

    return () => {
      ignore = true;
    };
  }, []);

  return state;
}

export default useLatestRecommendation;
