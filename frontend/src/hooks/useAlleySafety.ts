import { useEffect, useState } from "react";
import { getAlleySafety } from "../api/alleys";
import type { AlleySafety } from "../types/alley";

type LoadState =
  | { status: "loading" }
  | { status: "success"; safety: AlleySafety }
  | { status: "error" };

function useAlleySafety(alleyId: string) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    getAlleySafety(alleyId)
      .then((safety) => {
        if (!ignore) setState({ status: "success", safety });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [alleyId]);

  return state;
}

export default useAlleySafety;
