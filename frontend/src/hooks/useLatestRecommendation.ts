import { useEffect, useState } from "react";
import { getLatestRecommendation } from "../api/recommendations";
import type { Recommendation } from "../types/recommendation";
import useAuth from "./useAuth";

type LatestState =
  | { status: "loading" }
  | { status: "success"; recommendation: Recommendation | null };

function useLatestRecommendation() {
  const [state, setState] = useState<LatestState>({ status: "loading" });
  const { user, ready } = useAuth();
  const loggedIn = user !== null;

  useEffect(() => {
    if (!ready) return;
    let ignore = false;

    getLatestRecommendation(loggedIn)
      .catch(() => null)
      .then((recommendation) => {
        if (!ignore) setState({ status: "success", recommendation });
      });

    return () => {
      ignore = true;
    };
  }, [ready, loggedIn]);

  return state;
}

export default useLatestRecommendation;
