import { useId, useState } from "react";
import Button from "../components/Button";
import ComingSoon from "../components/ComingSoon";
import TopBarBack from "../components/layout/TopBarBack";
import CategoryStep from "../components/survey/CategoryStep";
import QuestionHeader from "../components/survey/QuestionHeader";
import SurveyProgress from "../components/survey/SurveyProgress";
import {
  INITIAL_ANSWERS,
  QUESTION_COPIES,
  TOTAL_STEPS,
} from "../constants/survey";
import type { SurveyAnswers } from "../types/survey";
import styles from "./SurveyPage.module.css";

const FIRST_STEP = 1;

function isStepAnswered(step: number, answers: SurveyAnswers): boolean {
  switch (step) {
    case 1:
      return answers.category !== null;
    default:
      return false;
  }
}

function SurveyPage() {
  const [step, setStep] = useState(FIRST_STEP);
  const [answers, setAnswers] = useState<SurveyAnswers>(INITIAL_ANSWERS);
  const titleId = useId();

  const copy = QUESTION_COPIES[step];
  const isFirstStep = step === FIRST_STEP;

  const goPrev = () => setStep((prev) => Math.max(prev - 1, FIRST_STEP));
  const goNext = () => setStep((prev) => Math.min(prev + 1, TOTAL_STEPS));

  return (
    <div className={styles.page}>
      <TopBarBack title="골목 추천" right={`${step}/${TOTAL_STEPS}`} />

      <main className={styles.body}>
        <SurveyProgress current={step} total={TOTAL_STEPS} />

        {copy ? (
          <>
            <div className={styles.header}>
              <QuestionHeader titleId={titleId} {...copy} />
            </div>
            <div className={styles.content}>
              {step === 1 && (
                <CategoryStep
                  value={answers.category}
                  onChange={(category) =>
                    setAnswers((prev) => ({ ...prev, category }))
                  }
                  labelledBy={titleId}
                />
              )}
            </div>
          </>
        ) : (
          <ComingSoon title={`Q${step}`} />
        )}

        <footer className={styles.actions}>
          {!isFirstStep && (
            <Button
              variant="secondary"
              className={styles.prevButton}
              onClick={goPrev}
            >
              이전
            </Button>
          )}
          <Button
            arrow
            disabled={!isStepAnswered(step, answers)}
            onClick={goNext}
          >
            다음
          </Button>
        </footer>
      </main>
    </div>
  );
}

export default SurveyPage;
