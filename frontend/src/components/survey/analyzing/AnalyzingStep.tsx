import { useEffect } from "react";
import { COMPLETE_HOLD_MS } from "../../../constants/analysis";
import useCreateRecommendation from "../../../hooks/useCreateRecommendation";
import type { SurveyAnswers } from "../../../types/survey";
import { formatAreaName } from "../../../utils/area";
import Button from "../../Button";
import styles from "./AnalyzingStep.module.css";
import AnalyzingView from "./AnalyzingView";

interface AnalyzingStepProps {
  answers: SurveyAnswers;
  onComplete: (recommendationId: string) => void;
  onCancel: () => void;
}

function buildTitle(answers: SurveyAnswers): string {
  if (!answers.area) return "골목을\n분석하고 있어요";
  const { alleyCount } = answers.area;
  return `${formatAreaName(answers.area)} 골목 ${alleyCount}곳을\n분석하고 있어요`;
}

function AnalyzingStep({ answers, onComplete, onCancel }: AnalyzingStepProps) {
  const { state, retry } = useCreateRecommendation(answers);

  useEffect(() => {
    if (state.status !== "success") return;
    const timer = setTimeout(
      () => onComplete(state.recommendationId),
      COMPLETE_HOLD_MS,
    );
    return () => clearTimeout(timer);
  }, [state, onComplete]);

  if (state.status === "error") {
    return (
      <div className={styles.error} role="alert">
        <h1 className={styles.errorTitle}>분석하지 못했어요</h1>
        <p className={styles.errorDescription}>잠시 후 다시 시도해 주세요.</p>
        <div className={styles.errorActions}>
          <Button variant="secondary" onClick={onCancel}>
            조건 확인으로
          </Button>
          <Button onClick={retry}>다시 시도</Button>
        </div>
      </div>
    );
  }

  return (
    <AnalyzingView
      title={buildTitle(answers)}
      isComplete={state.status === "success"}
    />
  );
}

export default AnalyzingStep;
