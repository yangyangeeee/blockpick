import { useState } from "react";
import iconClock from "../../../../assets/icons/icon-clock.svg";
import iconPin from "../../../../assets/icons/icon-pin.svg";
import {
  FALLBACK_KEYWORD_COUNT,
  POPULAR_KEYWORDS,
} from "../../../../constants/areas";
import useRecentAreas from "../../../../hooks/useRecentAreas";
import type { Area } from "../../../../types/area";
import { searchAreas } from "../../../../utils/area";
import Tag from "../../../Tag";
import EmptySearchResult from "../../../search/EmptySearchResult";
import HighlightedText from "../../../search/HighlightedText";
import AreaListItem from "./AreaListItem";
import AreaSearchField from "./AreaSearchField";
import styles from "./AreaSearchPanel.module.css";

interface AreaSearchPanelProps {
  onSelect: (area: Area) => void;
}

function describeArea(area: Area): string {
  return area.kind === "DISTRICT" ? "자치구" : area.districtName;
}

function AreaSearchPanel({ onSelect }: AreaSearchPanelProps) {
  const [query, setQuery] = useState("");
  const { recentAreas, addRecentArea, clearRecentAreas } = useRecentAreas();

  const hasQuery = query.trim() !== "";
  const results = searchAreas(query);

  const handleSelect = (area: Area) => {
    addRecentArea(area);
    onSelect(area);
  };

  const renderKeywordTags = (keywords: string[]) => (
    <div className={styles.tags}>
      {keywords.map((keyword) => (
        <Tag key={keyword} onClick={() => setQuery(keyword)}>
          {keyword}
        </Tag>
      ))}
    </div>
  );

  const renderSuggestions = () => (
    <>
      {recentAreas.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionLabel}>최근 검색</h3>
            <button
              type="button"
              className={styles.clearAllButton}
              onClick={clearRecentAreas}
            >
              전체 삭제
            </button>
          </div>
          <ul className={styles.list}>
            {recentAreas.map((area) => (
              <AreaListItem
                key={area.id}
                icon={iconClock}
                title={area.name}
                subtitle={describeArea(area)}
                onClick={() => handleSelect(area)}
              />
            ))}
          </ul>
        </section>
      )}
      <section className={styles.section}>
        <h3 className={styles.sectionLabel}>대학가 인기 검색어</h3>
        {renderKeywordTags(POPULAR_KEYWORDS)}
      </section>
    </>
  );

  const renderResults = () => (
    <section className={styles.results}>
      <h3 className={styles.resultCount} aria-live="polite">
        검색 결과 {results.length}
      </h3>
      <ul className={styles.list}>
        {results.map((area) => (
          <AreaListItem
            key={area.id}
            icon={iconPin}
            title={<HighlightedText text={area.name} query={query} />}
            subtitle={`${describeArea(area)} · 골목 ${area.alleyCount}곳`}
            onClick={() => handleSelect(area)}
          />
        ))}
      </ul>
    </section>
  );

  const renderEmpty = () => (
    <>
      <EmptySearchResult query={query} />
      <section className={styles.fallback}>
        <h3 className={styles.sectionLabel}>이런 동네는 어때요?</h3>
        {renderKeywordTags(POPULAR_KEYWORDS.slice(0, FALLBACK_KEYWORD_COUNT))}
      </section>
    </>
  );

  const renderBody = () => {
    if (!hasQuery) return renderSuggestions();
    return results.length > 0 ? renderResults() : renderEmpty();
  };

  return (
    <div className={styles.panel}>
      <AreaSearchField value={query} onChange={setQuery} />
      {renderBody()}
    </div>
  );
}

export default AreaSearchPanel;
