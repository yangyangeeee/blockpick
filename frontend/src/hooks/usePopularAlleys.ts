import { useEffect, useState } from "react";
import { getPopularAlleys } from "../api/search";
import type { PopularAlleys } from "../types/search";

function usePopularAlleys() {
  const [popular, setPopular] = useState<PopularAlleys | null>(null);

  useEffect(() => {
    let ignore = false;

    getPopularAlleys()
      .then((result) => {
        if (!ignore) setPopular(result);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  return popular;
}

export default usePopularAlleys;
