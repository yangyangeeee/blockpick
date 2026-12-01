import { useState } from "react";
import { MAX_RECENT_SEARCHES } from "../constants/search";
import {
  readRecentSearches,
  writeRecentSearches,
} from "../storage/recentSearches";

function useRecentSearches() {
  const [recentSearches, setRecentSearches] =
    useState<string[]>(readRecentSearches);

  const update = (next: string[]) => {
    setRecentSearches(next);
    writeRecentSearches(next);
  };

  const addRecentSearch = (keyword: string) => {
    const others = recentSearches.filter((recent) => recent !== keyword);
    update([keyword, ...others].slice(0, MAX_RECENT_SEARCHES));
  };

  const removeRecentSearch = (keyword: string) =>
    update(recentSearches.filter((recent) => recent !== keyword));

  const clearRecentSearches = () => update([]);

  return {
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
  };
}

export default useRecentSearches;
