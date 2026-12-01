import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import Button from "../../components/Button";
import EmptyPanel from "../../components/EmptyPanel";
import Label from "../../components/Label";
import StatusLayout from "../../components/StatusLayout";
import Tag from "../../components/Tag";
import TopBarBack from "../../components/layout/TopBarBack";
import AlleyListItem from "../../components/alley/AlleyListItem";
import NoMatchResult from "../../components/recommend/results/NoMatchResult";
import ResultsSkeleton from "../../components/recommend/results/ResultsSkeleton";
import ReasonFallbackResult from "../../components/recommend/results/ReasonFallbackResult";
import TopAlleyCard from "../../components/recommend/results/TopAlleyCard";
import useLatestRecommendation from "../../hooks/useLatestRecommendation";
import useRecommendation from "../../hooks/useRecommendation";
import {
  ROUTE_PATHS,
  toAlleyDetailPath,
  toResultPath,
} from "../../routes/paths";
import type { Recommendation } from "../../types/recommendation";
import { buildConditionTags, getCompetitorLabel } from "../../utils/survey";
import styles from "./ResultsPage.module.css";

interface ResultContentProps {
  recommendation: Recommendation;
  onUpdate: (recommendation: Recommendation) => void;
}

function ResultContent({ recommendation, onUpdate }: ResultContentProps) {
  const { id, conditions, alleys } = recommendation;
  const [topAlley, ...otherAlleys] = alleys;

  if (!topAlley) return <NoMatchResult recommendation={recommendation} />;
  if (topAlley.reason === null) {
    return (
      <ReasonFallbackResult
        recommendation={recommendation}
        onReasonsLoaded={onUpdate}
      />
    );
  }

  return (
    <>
      <header className={styles.header}>
        <Label>RESULT · {alleys.length} ALLEYS</Label>
        <h2 className={styles.title}>
          조건에 맞는 골목{"\n"}
          {alleys.length}곳을 찾았어요
        </h2>
        <ul className={styles.tags} aria-label="추천 조건">
          {buildConditionTags(conditions).map((tag) => (
            <li key={tag}>
              <Tag>{tag}</Tag>
            </li>
          ))}
        </ul>
      </header>

      <TopAlleyCard
        alley={topAlley}
        competitorLabel={getCompetitorLabel(conditions.category)}
        recommendationId={id}
      />

      {otherAlleys.length > 0 && (
        <section className={styles.others}>
          <h2 className={styles.othersTitle}>다른 후보</h2>
          <ul className={styles.otherList}>
            {otherAlleys.map((alley) => (
              <AlleyListItem
                key={alley.alleyId}
                rank={alley.rank}
                name={alley.name}
                subtitle={alley.summary}
                score={alley.score}
                photoUrl={alley.photoUrl}
                to={toAlleyDetailPath(alley.alleyId, id)}
              />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function ResultNotFound() {
  const navigate = useNavigate();

  return (
    <StatusLayout
      actions={
        <>
          <Button arrow onClick={() => navigate(ROUTE_PATHS.survey)}>
            새 추천 받기
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(ROUTE_PATHS.history)}
          >
            추천 기록 보기
          </Button>
        </>
      }
    >
      <EmptyPanel
        eyebrow="NOT FOUND"
        title="이 추천을 찾을 수 없어요"
        description={"기록이 삭제됐거나\n다른 기기에서 받은 추천이에요"}
      />
    </StatusLayout>
  );
}

function NoRecommendationYet() {
  const navigate = useNavigate();

  return (
    <StatusLayout
      actions={
        <Button arrow onClick={() => navigate(ROUTE_PATHS.survey)}>
          골목 추천 받기
        </Button>
      }
    >
      <EmptyPanel
        title="아직 받은 추천이 없어요"
        description={"조건 5가지만 알려주면\n나에게 맞는 골목을 찾아드릴게요"}
      />
    </StatusLayout>
  );
}

function ResultLoader({ recommendationId }: { recommendationId: string }) {
  const state = useRecommendation(recommendationId);
  const [updated, setUpdated] = useState<Recommendation | null>(null);

  if (state.status === "loading") return <ResultsSkeleton />;
  if (state.status === "error") return <ResultNotFound />;
  return (
    <ResultContent
      recommendation={updated ?? state.recommendation}
      onUpdate={setUpdated}
    />
  );
}

function LatestResult() {
  const state = useLatestRecommendation();

  if (state.status === "loading") return <ResultsSkeleton />;
  if (state.recommendation) {
    return <Navigate to={toResultPath(state.recommendation.id)} replace />;
  }
  return <NoRecommendationYet />;
}

function ResultsPage() {
  const { recommendationId } = useParams();

  return (
    <>
      <TopBarBack title="추천 결과" />
      <main className={styles.body}>
        {recommendationId ? (
          <ResultLoader recommendationId={recommendationId} />
        ) : (
          <LatestResult />
        )}
      </main>
    </>
  );
}

export default ResultsPage;
