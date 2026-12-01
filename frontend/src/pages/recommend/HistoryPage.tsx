import { useNavigate } from "react-router";
import Button from "../../components/Button";
import EmptyPanel from "../../components/EmptyPanel";
import HistoryItem from "../../components/recommend/history/HistoryItem";
import TopBarBack from "../../components/layout/TopBarBack";
import useRecommendationHistory from "../../hooks/useRecommendationHistory";
import { ROUTE_PATHS } from "../../routes/paths";
import type { Recommendation } from "../../types/recommendation";
import { formatMonthLabel } from "../../utils/format";
import styles from "./HistoryPage.module.css";

interface MonthGroup {
  label: string;
  items: Recommendation[];
}

function groupByMonth(history: Recommendation[]): MonthGroup[] {
  return history.reduce<MonthGroup[]>((groups, recommendation) => {
    const label = formatMonthLabel(recommendation.createdAt);
    const last = groups.at(-1);
    if (last?.label === label) last.items.push(recommendation);
    else groups.push({ label, items: [recommendation] });
    return groups;
  }, []);
}

function HistoryPage() {
  const navigate = useNavigate();
  const state = useRecommendationHistory();

  const renderBody = () => {
    if (state.status === "loading") return null;
    if (state.status === "error" || state.history.length === 0) {
      return (
        <EmptyPanel
          title="아직 받은 추천이 없어요"
          description={"조건 5가지를 입력하면\n첫 추천을 받을 수 있어요"}
        >
          <Button arrow onClick={() => navigate(ROUTE_PATHS.survey)}>
            골목 추천 받기
          </Button>
        </EmptyPanel>
      );
    }

    const latestId = state.history[0].id;
    return (
      <>
        <h1 className={styles.title}>
          받은 추천
          <span className={`font-display ${styles.count}`}>
            {state.history.length}
          </span>
        </h1>
        <p className={styles.caption}>
          같은 조건이면 다시 열어도 새로 계산하지 않아요
        </p>
        {groupByMonth(state.history).map((group) => (
          <section key={group.label} className={styles.group}>
            <h2 className={styles.month}>{group.label}</h2>
            <ul className={styles.list}>
              {group.items.map((recommendation) => (
                <HistoryItem
                  key={recommendation.id}
                  recommendation={recommendation}
                  isLatest={recommendation.id === latestId}
                />
              ))}
            </ul>
          </section>
        ))}
      </>
    );
  };

  return (
    <>
      <TopBarBack title="추천 기록" />
      <main className={styles.body}>{renderBody()}</main>
    </>
  );
}

export default HistoryPage;
