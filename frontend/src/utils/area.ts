import { SEARCHABLE_AREAS } from "../constants/areas";
import type { Area, SearchableArea } from "../types/area";

const MAX_SEARCH_RESULTS = 20;

export function formatAreaName(area: Area): string {
  return area.kind === "DISTRICT"
    ? area.name
    : `${area.districtName} ${area.name}`;
}

function normalize(text: string): string {
  return text.replace(/\s/g, "").toLowerCase();
}

function matchesQuery(area: SearchableArea, query: string): boolean {
  const targets = [area.name, ...(area.keywords ?? [])];
  return targets.some((target) => normalize(target).includes(query));
}

export function searchAreas(rawQuery: string): SearchableArea[] {
  const query = normalize(rawQuery);
  if (!query) return [];

  const matched = SEARCHABLE_AREAS.filter((area) => matchesQuery(area, query));
  const startsFirst = (area: SearchableArea) =>
    normalize(area.name).startsWith(query) ? 0 : 1;

  return matched
    .sort((a, b) => startsFirst(a) - startsFirst(b))
    .slice(0, MAX_SEARCH_RESULTS);
}

export interface TextPart {
  text: string;
  matched: boolean;
}

export function splitByQuery(text: string, rawQuery: string): TextPart[] {
  const query = rawQuery.trim();
  const index = query ? text.indexOf(query) : -1;
  if (index === -1) return [{ text, matched: false }];

  return [
    { text: text.slice(0, index), matched: false },
    { text: text.slice(index, index + query.length), matched: true },
    { text: text.slice(index + query.length), matched: false },
  ].filter((part) => part.text);
}
