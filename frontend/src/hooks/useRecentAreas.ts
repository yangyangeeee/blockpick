import { useState } from "react";
import { MAX_RECENT_AREAS } from "../constants/areas";
import type { Area } from "../types/area";

const STORAGE_KEY = "blockpick:recent-areas";

function readRecentAreas(): Area[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? (parsed as Area[]) : [];
  } catch {
    return [];
  }
}

function writeRecentAreas(areas: Area[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(areas));
  } catch {}
}

function useRecentAreas() {
  const [recentAreas, setRecentAreas] = useState<Area[]>(readRecentAreas);

  const updateRecentAreas = (next: Area[]) => {
    setRecentAreas(next);
    writeRecentAreas(next);
  };

  const addRecentArea = (area: Area) => {
    const others = recentAreas.filter((recent) => recent.id !== area.id);
    updateRecentAreas([area, ...others].slice(0, MAX_RECENT_AREAS));
  };

  const clearRecentAreas = () => updateRecentAreas([]);

  return { recentAreas, addRecentArea, clearRecentAreas };
}

export default useRecentAreas;
