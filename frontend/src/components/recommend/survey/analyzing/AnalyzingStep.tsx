import { useEffect } from "react";
import { COMPLETE_HOLD_MS } from "../../../../constants/analysis";
import useCreateRecommendation from "../../../../hooks/useCreateRecommendation";
import type { SurveyAnswers } from "../../../../types/survey";
import { formatAreaName } from "../../../../utils/area";
import Button from "../../../Button";
import EmptyPanel from "../../../EmptyPanel";
import NetworkError from "../../../NetworkError";
import TopBarBack from "../../../layout/TopBarBack";
import styles from "./AnalyzingStep.module.css";
import AnalyzingView from "./AnalyzingView";

interface AnalyzingStepProps {
  answers: SurveyAnswers;
  onComplete: (recommendationId: string) => void;
}

const KEPT_CONDITIONS_SHORT = "입력한 조건은 그대로 남아 있어요";
const KEPT_CONDITIONS = `연결이 끊겨서 골목 정보를 불러오지 못했어요.\n${KEPT_CONDITIONS_SHORT}`;
const RETRY_LATER = `잠시 후 다시 시도해 주세요.\n${KEPT_CONDITIONS_SHORT}`;

function buildTitle(answers: SurveyAnswers): string {
  if (!answers.area) return "골목을\n분석하고 있어요";
  const { alleyCount } = answers.area;
  return `${formatAreaName(answers.area)} 골목 ${alleyCount}곳을\n분석하고 있어요`;
}

function AnalyzingStep({ answers, onComplete }: AnalyzingStepProps) {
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
      <>
        <TopBarBack />
        <main className={styles.error}>
          {state.offline ? (
            <NetworkError description={KEPT_CONDITIONS} onRetry={retry} />
          ) : (
            <>
              <EmptyPanel
                role="alert"
                tone="danger"
                eyebrow="ERROR"
                title="분석하지 못했어요"
                description={RETRY_LATER}
              />
              <Button arrow onClick={retry}>
                다시 시도
              </Button>
            </>
          )}
        </main>
      </>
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
