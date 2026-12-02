import { createContext } from "react";
import type { SavedAlley } from "../types/alley";

export type SaveTarget = Omit<SavedAlley, "savedAt" | "scoreChange">;

export interface SavedAlleysContextValue {
  savedAlleys: SavedAlley[];
  isSaved: (alleyId: string) => boolean;
  save: (target: SaveTarget) => Promise<boolean>;
  remove: (alleyId: string) => Promise<boolean>;
  refresh: () => void;
}

export const SavedAlleysContext = createContext<SavedAlleysContextValue | null>(
  null,
);
