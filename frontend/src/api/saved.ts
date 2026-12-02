import type { SavedAlley, ScoreBasis } from "../types/alley";
import { deleteRequest, getJson, putJson } from "./client";

type ServerScoreBasis = "CONDITIONS" | "TREND";

interface SavedAlleyResponse {
  alleyId: string;
  name: string;
  address: string;
  score: number | null;
  scoreBasis: ServerScoreBasis;
  photoUrl: string | null;
  savedAt: string;
  scoreChange: number;
}

const TO_SERVER_BASIS: Record<ScoreBasis, ServerScoreBasis> = {
  conditions: "CONDITIONS",
  weekly: "TREND",
};

function toSavedAlley(response: SavedAlleyResponse): SavedAlley {
  return {
    ...response,
    scoreBasis: response.scoreBasis === "CONDITIONS" ? "conditions" : "weekly",
  };
}

export async function getSavedAlleys(): Promise<SavedAlley[]> {
  const saved = await getJson<SavedAlleyResponse[]>("/me/saved-alleys");
  return saved.map(toSavedAlley);
}

export async function saveAlley(
  alleyId: string,
  score: number | null,
  scoreBasis: ScoreBasis | undefined,
): Promise<SavedAlley> {
  const saved = await putJson<SavedAlleyResponse>(
    `/me/saved-alleys/${encodeURIComponent(alleyId)}`,
    { score, scoreBasis: TO_SERVER_BASIS[scoreBasis ?? "weekly"] },
  );
  return toSavedAlley(saved);
}

export function unsaveAlley(alleyId: string): Promise<void> {
  return deleteRequest(`/me/saved-alleys/${encodeURIComponent(alleyId)}`);
}
