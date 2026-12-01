import { useEffect, useState } from "react";
import { getRecommendation } from "../api/recommendations";
import type { Recommendation } from "../types/recommendation";

type LoadState =
  | { status: "loading" }
  | { status: "success"; recommendation: Recommendation }
  | { status: "error" };

function useRecommendation(id: string) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    getRecommendation(id)
      .then((recommendation) => {
        if (!ignore) setState({ status: "success", recommendation });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  return state;
}

export default useRecommendation;
