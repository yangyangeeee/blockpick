import { Link } from "react-router";
import iconClearMuted from "../../assets/icons/icon-clear-muted.svg";
import { SEARCH_TOPICS } from "../../constants/search";
import usePopularAlleys from "../../hooks/usePopularAlleys";
import { toAlleyDetailPath } from "../../routes/paths";
import type { RankChange } from "../../types/search";
import { formatMonthDay } from "../../utils/format";
import Tag from "../Tag";
import styles from "./SearchStart.module.css";

interface SearchStartProps {
  recentSearches: string[];
  onSearch: (keyword: string) => void;
  onRemoveRecent: (keyword: string) => void;
  onClearRecent: () => void;
}

function describeChange(change: RankChange) {
  if (change === "NEW") return { text: "NEW", label: "새로 진입", up: true };
  if (change > 0)
    return { text: `▲${change}`, label: `${change}계단 상승`, up: true };
  if (change < 0) {
    return { text: `▼${-change}`, label: `${-change}계단 하락`, up: false };
  }
  return { text: "—", label: "변동 없음", up: false };
}

function SearchStart({
  recentSearches,
  onSearch,
  onRemoveRecent,
  onClearRecent,
}: SearchStartProps) {
  const popular = usePopularAlleys();

  return (
    <div className={styles.start}>
      {recentSearches.length > 0 && (
        <section className={styles.section}>
          <div className={styles.header}>
            <h2 className={styles.title}>최근 검색어</h2>
            <button
              type="button"
              className={styles.headerAction}
              onClick={onClearRecent}
            >
              전체 삭제
            </button>
          </div>
          <ul className={styles.chips}>
            {recentSearches.map((keyword) => (
              <li key={keyword} className={styles.chip}>
                <button
                  type="button"
                  className={styles.chipKeyword}
                  onClick={() => onSearch(keyword)}
                >
                  {keyword}
                </button>
                <button
                  type="button"
                  className={styles.chipRemove}
                  onClick={() => onRemoveRecent(keyword)}
                  aria-label={`${keyword} 삭제`}
                >
                  <img src={iconClearMuted} width={10} height={10} alt="" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {popular && (
        <section className={styles.section}>
          <div className={styles.header}>
            <h2 className={styles.title}>지금 많이 찾는 골목</h2>
            <p className={styles.headerMeta}>
              {formatMonthDay(popular.baseDate)} 기준
            </p>
          </div>
          <ol className={styles.ranking}>
            {popular.alleys.map((alley) => {
              const change = describeChange(alley.change);
              return (
                <li key={alley.alleyId}>
                  <Link
                    className={styles.rankRow}
                    to={toAlleyDetailPath(alley.alleyId)}
                  >
                    <span
                      className={`font-display ${styles.rank} ${alley.rank === 1 ? styles.topRank : ""}`}
                    >
                      {alley.rank}
                    </span>
                    <span className={styles.rankText}>
                      <span className={styles.rankName}>{alley.name}</span>
                      <span className={styles.rankDistrict}>
                        {alley.districtName}
                      </span>
                    </span>
                    <span
                      className={`font-display ${styles.change} ${change.up ? styles.changeUp : ""}`}
                    >
                      <span aria-hidden="true">{change.text}</span>
                      <span className="sr-only">{change.label}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section className={styles.section}>
        <div className={styles.header}>
          <h2 className={styles.title}>주제로 찾기</h2>
        </div>
        <div className={styles.topics}>
          {SEARCH_TOPICS.map((topic) => (
            <Tag key={topic} onClick={() => onSearch(topic)}>
              #{topic}
            </Tag>
          ))}
        </div>
      </section>
    </div>
  );
}

export default SearchStart;
