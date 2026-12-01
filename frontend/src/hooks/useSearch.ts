import { useEffect, useState } from "react";
import { searchAll } from "../api/search";
import type { SearchResult, SearchSort } from "../types/search";
import type { Category } from "../types/survey";

const EMPTY_RESULT: SearchResult = { alleys: [], areas: [] };

interface SearchState {
  query: string;
  result: SearchResult;
}

function useSearch(query: string, category: Category | null, sort: SearchSort) {
  const [state, setState] = useState<SearchState>({
    query: "",
    result: EMPTY_RESULT,
  });

  useEffect(() => {
    let ignore = false;

    searchAll(query, category, sort)
      .then((result) => {
        if (!ignore) setState({ query, result });
      })
      .catch(() => {
        if (!ignore) setState({ query, result: EMPTY_RESULT });
      });

    return () => {
      ignore = true;
    };
  }, [query, category, sort]);

  return {
    result: state.result,
    isLoading: state.query !== query,
  };
}

export default useSearch;
