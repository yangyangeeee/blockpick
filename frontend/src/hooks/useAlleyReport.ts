import { useEffect, useState } from "react";
import { getAlleyDetail } from "../api/alleys";
import { getRecommendation } from "../api/recommendations";
import type { AlleyDetail } from "../types/alley";
import type { AlleyRecommendation } from "../types/recommendation";
import type { Category } from "../types/survey";

export interface AlleyReport {
  detail: AlleyDetail;
  pick: AlleyRecommendation | null;
  category: Category | null;
}

type LoadState =
  | { status: "loading" }
  | { status: "success"; report: AlleyReport }
  | { status: "error" };

async function findPick(alleyId: string, recommendationId: string | null) {
  if (!recommendationId) return { pick: null, category: null };
  try {
    const recommendation = await getRecommendation(recommendationId);
    return {
      pick: recommendation.alleys.find((a) => a.alleyId === alleyId) ?? null,
      category: recommendation.conditions.category,
    };
  } catch {
    return { pick: null, category: null };
  }
}

async function loadAlleyReport(
  alleyId: string,
  recommendationId: string | null,
): Promise<AlleyReport> {
  const { pick, category } = await findPick(alleyId, recommendationId);
  const detail = await getAlleyDetail(alleyId, category);
  return { detail, pick, category };
}

function useAlleyReport(alleyId: string, recommendationId: string | null) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let ignore = false;

    loadAlleyReport(alleyId, recommendationId)
      .then((report) => {
        if (!ignore) setState({ status: "success", report });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, [alleyId, recommendationId]);

  return state;
}

export default useAlleyReport;
