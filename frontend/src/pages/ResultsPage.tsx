import { useNavigate, useParams } from "react-router";
import Button from "../components/Button";
import Label from "../components/Label";
import Tag from "../components/Tag";
import TopBarBack from "../components/layout/TopBarBack";
import AlleyListItem from "../components/results/AlleyListItem";
import TopAlleyCard from "../components/results/TopAlleyCard";
import useRecommendation from "../hooks/useRecommendation";
import { ROUTE_PATHS } from "../routes/paths";
import type { Recommendation } from "../types/recommendation";
import { buildConditionTags, getCompetitorLabel } from "../utils/survey";
import styles from "./ResultsPage.module.css";

interface ResultEmptyProps {
  title: string;
  description: string;
}

function ResultEmpty({ title, description }: ResultEmptyProps) {
  const navigate = useNavigate();

  return (
    <div className={styles.empty}>
      <h2 className={styles.emptyTitle}>{title}</h2>
      <p className={styles.emptyDescription}>{description}</p>
      <Button arrow onClick={() => navigate(ROUTE_PATHS.survey)}>
        골목 추천 받기
      </Button>
    </div>
  );
}

function ResultContent({ recommendation }: { recommendation: Recommendation }) {
  const { conditions, alleys } = recommendation;
  const [topAlley, ...otherAlleys] = alleys;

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

      {topAlley && (
        <TopAlleyCard
          alley={topAlley}
          competitorLabel={getCompetitorLabel(conditions.category)}
        />
      )}

      {otherAlleys.length > 0 && (
        <section className={styles.others}>
          <h2 className={styles.othersTitle}>다른 후보</h2>
          <ul className={styles.otherList}>
            {otherAlleys.map((alley) => (
              <AlleyListItem key={alley.alleyId} alley={alley} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function ResultLoader({ recommendationId }: { recommendationId: string }) {
  const state = useRecommendation(recommendationId);

  if (state.status === "loading") {
    return <p className={styles.loading}>추천 결과를 불러오는 중이에요</p>;
  }
  if (state.status === "error") {
    return (
      <ResultEmpty
        title="추천 결과를 찾을 수 없어요"
        description="결과가 만료됐거나 잘못된 주소예요. 조건을 다시 입력해 주세요."
      />
    );
  }
  return <ResultContent recommendation={state.recommendation} />;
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
          <ResultEmpty
            title="아직 받은 추천이 없어요"
            description="조건 5가지만 알려주면 나에게 맞는 골목을 찾아드릴게요."
          />
        )}
      </main>
    </>
  );
}

export default ResultsPage;
