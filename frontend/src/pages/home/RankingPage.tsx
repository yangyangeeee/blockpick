import { useSearchParams } from "react-router";
import { getRankingDistricts } from "../../api/alleys";
import NetworkError from "../../components/NetworkError";
import DropdownCompact from "../../components/form/DropdownCompact";
import TopBarBack from "../../components/layout/TopBarBack";
import RankingItem from "../../components/ranking/RankingItem";
import RankingSkeleton from "../../components/ranking/RankingSkeleton";
import { CATEGORY_OPTIONS } from "../../constants/survey";
import useWeeklyRanking from "../../hooks/useWeeklyRanking";
import type { WeeklyRanking } from "../../types/alley";
import type { Category } from "../../types/survey";
import { formatCount, formatMonthDay } from "../../utils/format";
import styles from "./RankingPage.module.css";

const CATEGORY_PARAM = "category";
const DISTRICT_PARAM = "district";
const ALL_DISTRICTS = "ALL";
const RANKING_CATEGORIES: Category[] = ["CAFE", "FOOD", "FASHION", "BEAUTY"];

const CATEGORY_CHIPS = [
  { value: null, label: "전체" },
  ...CATEGORY_OPTIONS.filter((option) =>
    RANKING_CATEGORIES.includes(option.value),
  ).map((option) => ({ value: option.value, label: option.shortLabel })),
];

const DISTRICT_OPTIONS = [
  { value: ALL_DISTRICTS, label: "서울 전체" },
  ...getRankingDistricts().map((district) => ({
    value: district.code,
    label: district.name,
  })),
];

function parseCategory(raw: string | null): Category | null {
  return RANKING_CATEGORIES.find((category) => category === raw) ?? null;
}

function parseDistrict(raw: string | null): string {
  const found = DISTRICT_OPTIONS.find((option) => option.value === raw);
  return found?.value ?? ALL_DISTRICTS;
}

function describeBasis(ranking: WeeklyRanking): string {
  const date = formatMonthDay(ranking.weekStartDate);
  const total = formatCount(ranking.totalCount);
  return `${ranking.regionName} ${total}곳 중 · ${date} 기준 주간 점수`;
}

function RankingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = parseCategory(searchParams.get(CATEGORY_PARAM));
  const district = parseDistrict(searchParams.get(DISTRICT_PARAM));
  const districtCode = district === ALL_DISTRICTS ? null : district;
  const { state, retry } = useWeeklyRanking(category, districtCode);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  return (
    <>
      <TopBarBack title="이번 주 순위" />
      <main className={styles.body} aria-busy={state.status === "loading"}>
        <div className={styles.chips} role="group" aria-label="업종">
          {CATEGORY_CHIPS.map((chip) => {
            const selected = chip.value === category;
            return (
              <button
                key={chip.label}
                type="button"
                className={`${styles.chip} ${selected ? styles.selected : ""}`}
                aria-pressed={selected}
                onClick={() => updateParam(CATEGORY_PARAM, chip.value)}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className={styles.toolbar}>
          <p className={styles.basis}>
            {state.status === "success" && describeBasis(state.ranking)}
          </p>
          <DropdownCompact
            label="지역"
            value={district}
            options={DISTRICT_OPTIONS}
            onChange={(value) =>
              updateParam(
                DISTRICT_PARAM,
                value === ALL_DISTRICTS ? null : value,
              )
            }
          />
        </div>

        {state.status === "loading" && <RankingSkeleton />}
        {state.status === "error" && (
          <div className={styles.error}>
            <NetworkError onRetry={retry} />
          </div>
        )}
        {state.status === "success" && (
          <ol className={styles.list}>
            {state.ranking.alleys.map((alley) => (
              <RankingItem key={alley.alleyId} alley={alley} />
            ))}
          </ol>
        )}
      </main>
    </>
  );
}

export default RankingPage;
