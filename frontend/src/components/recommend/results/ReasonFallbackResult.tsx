import { useState } from "react";
import { Link } from "react-router";
import { regenerateReasons } from "../../../api/recommendations";
import useToast from "../../../hooks/useToast";
import { toAlleyDetailPath } from "../../../routes/paths";
import type { Recommendation } from "../../../types/recommendation";
import Score from "../../Score";
import styles from "./ReasonFallbackResult.module.css";

interface ReasonFallbackResultProps {
  recommendation: Recommendation;
  onReasonsLoaded: (recommendation: Recommendation) => void;
}

function ReasonFallbackResult({
  recommendation,
  onReasonsLoaded,
}: ReasonFallbackResultProps) {
  const showToast = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const { id, alleys } = recommendation;
  const [topAlley, ...otherAlleys] = alleys;

  const handleReload = async () => {
    setIsLoading(true);
    try {
      onReasonsLoaded(await regenerateReasons(id));
    } catch {
      showToast({
        message: "AI 설명을 불러오지 못했어요. 잠시 후 다시 시도해 주세요",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.fallback}>
      <h2 className={styles.title}>
        조건에 맞는 골목{"\n"}
        {alleys.length}곳을 찾았어요
      </h2>
      <p className={styles.notice} role="status">
        <span className={styles.noticeMark} aria-hidden="true" />
        AI 설명을 잠시 불러오지 못해서 데이터 요약으로 보여드려요. 점수와 순위는
        정상이에요.
      </p>

      <div className={styles.heading}>
        <Link
          className={styles.name}
          to={toAlleyDetailPath(topAlley.alleyId, id)}
        >
          {topAlley.name}
        </Link>
        <Score value={topAlley.score} />
      </div>

      <section className={styles.summary} aria-label="데이터 요약">
        <p className={`font-display ${styles.summaryLabel}`}>데이터 요약</p>
        <ul className={styles.highlights}>
          {(topAlley.highlights ?? []).map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </section>

      <button
        type="button"
        className={styles.reload}
        onClick={handleReload}
        disabled={isLoading}
      >
        {isLoading ? "AI 설명을 불러오는 중이에요" : "AI 설명 다시 불러오기"}
      </button>

      {otherAlleys.length > 0 && (
        <p className={styles.others}>
          {otherAlleys
            .map((alley) => `${alley.rank}위 ${alley.name} ${alley.score}`)
            .join(" · ")}
        </p>
      )}
    </div>
  );
}

export default ReasonFallbackResult;
