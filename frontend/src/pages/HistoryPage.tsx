import EmptyState from "../components/EmptyState";
import HistoryItem from "../components/history/HistoryItem";
import TopBarBack from "../components/layout/TopBarBack";
import useRecommendationHistory from "../hooks/useRecommendationHistory";
import styles from "./HistoryPage.module.css";

function HistoryPage() {
  const state = useRecommendationHistory();

  const renderBody = () => {
    if (state.status === "loading") return null;
    if (state.status === "error" || state.history.length === 0) {
      return (
        <EmptyState
          title="아직 받은 추천이 없어요"
          description="조건 5가지만 알려주면 나에게 맞는 골목을 찾아드릴게요."
        />
      );
    }
    return (
      <>
        <p className={styles.count}>
          총{" "}
          <span className={`font-display ${styles.countValue}`}>
            {state.history.length}
          </span>
          번 추천받았어요
        </p>
        <ul className={styles.list}>
          {state.history.map((recommendation) => (
            <HistoryItem
              key={recommendation.id}
              recommendation={recommendation}
            />
          ))}
        </ul>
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
