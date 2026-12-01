import { useNavigate } from "react-router";
import Button from "../components/Button";
import Label from "../components/Label";
import NetworkError from "../components/NetworkError";
import AlleyListItem from "../components/alley/AlleyListItem";
import HomeSkeleton from "../components/home/HomeSkeleton";
import WeeklyFeatureCard from "../components/home/WeeklyFeatureCard";
import TopBarMain from "../components/layout/TopBarMain";
import useToast from "../hooks/useToast";
import useWeeklyAlleys from "../hooks/useWeeklyAlleys";
import { ROUTE_PATHS, toAlleyDetailPath } from "../routes/paths";
import type { WeeklyAlleys } from "../types/alley";
import { formatMonthDay } from "../utils/format";
import styles from "./HomePage.module.css";

const RANKING_NOTICE = "전체 순위는 곧 열려요";

interface WeeklyRankingProps {
  weekly: WeeklyAlleys;
  onViewAll: () => void;
}

function WeeklyRanking({ weekly, onViewAll }: WeeklyRankingProps) {
  const [featured, ...others] = weekly.alleys;

  return (
    <>
      <header className={styles.intro}>
        <Label>WEEKLY ALLEY · {formatMonthDay(weekly.weekStartDate)}</Label>
        <h1 className={styles.title}>이번 주,{"\n"}골목이 움직인다</h1>
        <p className={styles.description}>
          유동인구와 개·폐업 데이터로 고른{"\n"}창업하기 좋은 골목{" "}
          {weekly.alleys.length}곳
        </p>
      </header>

      {featured && <WeeklyFeatureCard alley={featured} />}

      {others.length > 0 && (
        <section className={styles.ranking}>
          <div className={styles.rankingHeader}>
            <h2 className={styles.rankingTitle}>이번 주 순위</h2>
            <button
              type="button"
              className={styles.viewAll}
              onClick={onViewAll}
            >
              전체 보기
            </button>
          </div>
          <ul className={styles.rankingList}>
            {others.map((alley) => (
              <AlleyListItem
                key={alley.alleyId}
                rank={alley.rank}
                name={alley.name}
                subtitle={alley.address}
                score={alley.score}
                photoUrl={alley.photoUrl}
                to={toAlleyDetailPath(alley.alleyId)}
              />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const { state, retry } = useWeeklyAlleys();
  const showToast = useToast();

  return (
    <>
      <TopBarMain />
      <main
        className={`${styles.body} ${state.status === "error" ? styles.fill : ""}`}
        aria-busy={state.status === "loading"}
      >
        {state.status === "loading" && <HomeSkeleton />}
        {state.status === "error" && <NetworkError onRetry={retry} />}
        {state.status === "success" && (
          <>
            <WeeklyRanking
              weekly={state.weekly}
              onViewAll={() => showToast(RANKING_NOTICE)}
            />
            <Button
              arrow
              className={styles.cta}
              onClick={() => navigate(ROUTE_PATHS.survey)}
            >
              내 조건으로 골목 찾기
            </Button>
          </>
        )}
      </main>
    </>
  );
}

export default HomePage;
