import iconChevronDown from "../../assets/icons/icon-chevron-down.svg";
import {
  SEARCH_SORT_OPTIONS,
  SEARCH_TABS,
  SEARCH_TOPICS,
} from "../../constants/search";
import type { SearchResult, SearchSort, SearchTab } from "../../types/search";
import Tag from "../Tag";
import AreaResultItem from "./AreaResultItem";
import EmptySearchResult from "./EmptySearchResult";
import SearchAlleyItem from "./SearchAlleyItem";
import styles from "./SearchResults.module.css";

const FALLBACK_TOPIC_COUNT = 4;

function toSort(value: string): SearchSort {
  return SEARCH_SORT_OPTIONS.find((o) => o.value === value)?.value ?? "fit";
}

interface SearchResultsProps {
  query: string;
  result: SearchResult;
  tab: SearchTab;
  sort: SearchSort;
  categoryLabel: string | null;
  onTabChange: (tab: SearchTab) => void;
  onSortChange: (sort: SearchSort) => void;
  onSearch: (keyword: string) => void;
}

function SearchResults({
  query,
  result,
  tab,
  sort,
  categoryLabel,
  onTabChange,
  onSortChange,
  onSearch,
}: SearchResultsProps) {
  const counts = {
    all: result.alleys.length + result.areas.length,
    alley: result.alleys.length,
    area: result.areas.length,
  };

  if (counts.all === 0) {
    return (
      <div className={styles.results}>
        <EmptySearchResult query={query} />
        <section className={styles.fallback}>
          <h2 className={styles.fallbackTitle}>이런 주제는 어때요?</h2>
          <div className={styles.topics}>
            {SEARCH_TOPICS.slice(0, FALLBACK_TOPIC_COUNT).map((topic) => (
              <Tag key={topic} onClick={() => onSearch(topic)}>
                #{topic}
              </Tag>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const showAlleys = tab !== "area" && result.alleys.length > 0;
  const showAreas = tab !== "alley" && result.areas.length > 0;

  return (
    <div className={styles.results}>
      <div className={styles.tabs} role="tablist" aria-label="검색 결과 종류">
        {SEARCH_TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            className={styles.tab}
            onClick={() => onTabChange(value)}
          >
            {label}
            <span className={`font-display ${styles.tabCount}`}>
              {counts[value]}
            </span>
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {showAlleys && (
          <section>
            <h2 className="sr-only">골목</h2>
            <div className={styles.toolbar}>
              {categoryLabel ? (
                <span className={styles.basis}>{categoryLabel} 기준 점수</span>
              ) : (
                <span />
              )}
              <label className={styles.sort}>
                <span className="sr-only">정렬</span>
                <select
                  className={styles.sortSelect}
                  value={sort}
                  onChange={(event) => onSortChange(toSort(event.target.value))}
                >
                  {SEARCH_SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <img src={iconChevronDown} width={14} height={14} alt="" />
              </label>
            </div>
            <ul className={styles.alleyList}>
              {result.alleys.map((alley) => (
                <SearchAlleyItem
                  key={alley.alleyId}
                  alley={alley}
                  query={query}
                />
              ))}
            </ul>
          </section>
        )}

        {showAreas && (
          <section className={showAlleys ? styles.areaSection : undefined}>
            <h2 className={`font-display ${styles.groupLabel}`}>지역</h2>
            <ul className={styles.areaList}>
              {result.areas.map((area) => (
                <AreaResultItem key={area.id} area={area} query={query} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export default SearchResults;
