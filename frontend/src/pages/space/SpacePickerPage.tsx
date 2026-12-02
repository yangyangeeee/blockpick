import { useState } from "react";
import { Link } from "react-router";
import iconSearch from "../../assets/icons/icon-search-muted.svg";
import Score from "../../components/Score";
import TopBarBack from "../../components/layout/TopBarBack";
import { CATEGORY_OPTIONS } from "../../constants/survey";
import useLatestRecommendation from "../../hooks/useLatestRecommendation";
import useSavedAlleys from "../../hooks/useSavedAlleys";
import useSearch from "../../hooks/useSearch";
import { ROUTE_PATHS, toSpacePath } from "../../routes/paths";
import type { Recommendation } from "../../types/recommendation";
import { formatKoreanDate } from "../../utils/format";
import styles from "./SpacePickerPage.module.css";

interface PickRow {
  alleyId: string;
  name: string;
  meta: string;
  score: number | null;
}

function isToday(isoDate: string): boolean {
  return new Date(isoDate).toDateString() === new Date().toDateString();
}

function toRecentRow(recommendation: Recommendation): PickRow | null {
  const [topAlley] = recommendation.alleys;
  if (!topAlley) return null;
  const category = CATEGORY_OPTIONS.find(
    (option) => option.value === recommendation.conditions.category,
  );
  const day = isToday(recommendation.createdAt)
    ? "오늘"
    : formatKoreanDate(recommendation.createdAt);
  return {
    alleyId: topAlley.alleyId,
    name: topAlley.name,
    meta: `${day} · ${category?.shortLabel ?? ""} 추천 1위`,
    score: topAlley.score,
  };
}

function PickList({ title, rows }: { title: string; rows: PickRow[] }) {
  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>{title}</h2>
      <ul className={styles.list}>
        {rows.map((row) => (
          <li key={row.alleyId}>
            <Link className={styles.row} to={toSpacePath(row.alleyId)}>
              <span className={styles.text}>
                <span className={styles.name}>{row.name}</span>
                <span className={styles.meta}>{row.meta}</span>
              </span>
              {row.score !== null && <Score value={row.score} />}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SpacePickerPage() {
  const [query, setQuery] = useState("");
  const trimmed = query.trim();
  const { result } = useSearch(trimmed, null, "fit");
  const latest = useLatestRecommendation();
  const { savedAlleys } = useSavedAlleys();

  const recentRow =
    latest.status === "success" && latest.recommendation
      ? toRecentRow(latest.recommendation)
      : null;
  const savedRows = savedAlleys.map((alley) => ({
    alleyId: alley.alleyId,
    name: alley.name,
    meta: `저장 · ${formatKoreanDate(alley.savedAt)}`,
    score: alley.score,
  }));
  const searchRows = result.alleys.map((alley) => ({
    alleyId: alley.alleyId,
    name: alley.name,
    meta: alley.address,
    score: alley.score,
  }));

  return (
    <>
      <TopBarBack title="공간 구하기" />
      <main className={styles.body}>
        <h1 className={styles.title}>어느 골목에서 찾을까요?</h1>
        <p className={styles.description}>
          골목을 고르면 임대 시세와 주변 중개사무소를 보여 드려요.
        </p>

        <label className={styles.search}>
          <img src={iconSearch} width={20} height={20} alt="" />
          <input
            className={styles.searchInput}
            type="search"
            placeholder="동네나 골목 이름 검색"
            aria-label="동네나 골목 이름 검색"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        {trimmed ? (
          searchRows.length > 0 ? (
            <PickList title="검색 결과" rows={searchRows} />
          ) : (
            <p className={styles.empty}>‘{trimmed}’에 맞는 골목이 없어요</p>
          )
        ) : (
          <>
            {recentRow && (
              <PickList title="최근 추천 골목" rows={[recentRow]} />
            )}
            {savedRows.length > 0 && (
              <PickList title="저장한 골목" rows={savedRows} />
            )}
          </>
        )}

        <Link className={styles.surveyLink} to={ROUTE_PATHS.survey}>
          골목이 없다면 조건을 입력해 추천부터 받아 보세요 ›
        </Link>
      </main>
    </>
  );
}

export default SpacePickerPage;
