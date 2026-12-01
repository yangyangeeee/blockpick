import { useState } from "react";
import { useSearchParams } from "react-router";
import SearchAutocomplete from "../../components/search/SearchAutocomplete";
import SearchBar from "../../components/search/SearchBar";
import SearchResults from "../../components/search/SearchResults";
import SearchStart from "../../components/search/SearchStart";
import {
  SEARCH_QUERY_PARAM,
  SEARCH_SORT_OPTIONS,
  SEARCH_SORT_PARAM,
  SEARCH_TAB_PARAM,
  SEARCH_TABS,
} from "../../constants/search";
import useAuth from "../../hooks/useAuth";
import useRecentSearches from "../../hooks/useRecentSearches";
import useSearch from "../../hooks/useSearch";
import { readLastConditions } from "../../storage/lastConditions";
import type { SearchSort, SearchTab } from "../../types/search";
import { getCategoryShortLabel } from "../../utils/survey";

type SearchView = "start" | "autocomplete" | "results";

function parseTab(raw: string | null): SearchTab {
  return SEARCH_TABS.find((tab) => tab.value === raw)?.value ?? "all";
}

function parseSort(raw: string | null): SearchSort {
  return SEARCH_SORT_OPTIONS.find((sort) => sort.value === raw)?.value ?? "fit";
}

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const submittedQuery = searchParams.get(SEARCH_QUERY_PARAM) ?? "";
  const tab = parseTab(searchParams.get(SEARCH_TAB_PARAM));
  const sort = parseSort(searchParams.get(SEARCH_SORT_PARAM));

  const [draft, setDraft] = useState(submittedQuery);
  const [prevSubmitted, setPrevSubmitted] = useState(submittedQuery);
  if (submittedQuery !== prevSubmitted) {
    setPrevSubmitted(submittedQuery);
    setDraft(submittedQuery);
  }

  const { user } = useAuth();
  const [category] = useState(
    () => readLastConditions(user?.id ?? null)?.category ?? null,
  );
  const {
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
  } = useRecentSearches();

  const trimmedDraft = draft.trim();
  const view: SearchView = !trimmedDraft
    ? "start"
    : submittedQuery && trimmedDraft === submittedQuery
      ? "results"
      : "autocomplete";

  const { result } = useSearch(
    view === "results" ? submittedQuery : trimmedDraft,
    category,
    view === "results" ? sort : "fit",
  );

  const submitSearch = (keyword: string) => {
    addRecentSearch(keyword);
    setDraft(keyword);
    const next = new URLSearchParams({ [SEARCH_QUERY_PARAM]: keyword });
    if (tab !== "all") next.set(SEARCH_TAB_PARAM, tab);
    setSearchParams(next);
  };

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  return (
    <>
      <SearchBar
        value={draft}
        autoFocus={!submittedQuery}
        onChange={setDraft}
        onSubmit={submitSearch}
      />
      <main>
        {view === "start" && (
          <SearchStart
            recentSearches={recentSearches}
            onSearch={submitSearch}
            onRemoveRecent={removeRecentSearch}
            onClearRecent={clearRecentSearches}
          />
        )}
        {view === "autocomplete" && (
          <SearchAutocomplete query={trimmedDraft} result={result} />
        )}
        {view === "results" && (
          <SearchResults
            query={submittedQuery}
            result={result}
            tab={tab}
            sort={sort}
            categoryLabel={getCategoryShortLabel(category)}
            onTabChange={(next) => updateParam(SEARCH_TAB_PARAM, next)}
            onSortChange={(next) => updateParam(SEARCH_SORT_PARAM, next)}
            onSearch={submitSearch}
          />
        )}
      </main>
    </>
  );
}

export default SearchPage;
