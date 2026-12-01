import { useEffect, useState } from "react";
import { getNearbyAgents } from "../api/space";
import type { RealEstateAgent } from "../types/space";

type LoadState =
  | { status: "loading" }
  | { status: "success"; agents: RealEstateAgent[] }
  | { status: "error" };

function useNearbyAgents(alleyId: string) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;

    getNearbyAgents(alleyId)
      .then((agents) => {
        if (!ignore) setState({ status: "success", agents });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [alleyId, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  };

  return { state, retry };
}

export default useNearbyAgents;
