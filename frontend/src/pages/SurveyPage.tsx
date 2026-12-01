import { useId, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import Button from "../components/Button";
import ComingSoon from "../components/ComingSoon";
import TopBarBack from "../components/layout/TopBarBack";
import BudgetStep from "../components/survey/BudgetStep";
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
const STEP_PARAM = "step";

type StepDirection = "forward" | "backward";

function parseStep(raw: string | null): number {
  const step = Number(raw ?? FIRST_STEP);
  const isValid =
    Number.isInteger(step) && step >= FIRST_STEP && step <= TOTAL_STEPS;
  return isValid ? step : FIRST_STEP;
}

function isStepAnswered(step: number, answers: SurveyAnswers): boolean {
  switch (step) {
    case 1:
      return answers.category !== null;
    case 2:
      return answers.budget !== null;
    default:
      return false;
  }
}

function getFurthestReachableStep(answers: SurveyAnswers): number {
  for (let step = FIRST_STEP; step < TOTAL_STEPS; step++) {
    if (!isStepAnswered(step, answers)) return step;
  }
  return TOTAL_STEPS;
}

function SurveyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<SurveyAnswers>(INITIAL_ANSWERS);
  const titleId = useId();

  const requestedStep = parseStep(searchParams.get(STEP_PARAM));
  const step = Math.min(requestedStep, getFurthestReachableStep(answers));

  const [prevStep, setPrevStep] = useState(step);
  const [direction, setDirection] = useState<StepDirection>("forward");
  if (step !== prevStep) {
    setPrevStep(step);
    setDirection(step > prevStep ? "forward" : "backward");
  }

  if (requestedStep !== step) {
    return <Navigate to={{ search: `?${STEP_PARAM}=${step}` }} replace />;
  }

  const updateAnswer = <K extends keyof SurveyAnswers>(
    key: K,
    value: SurveyAnswers[K],
  ) => setAnswers((prev) => ({ ...prev, [key]: value }));

  const goNext = () => setSearchParams({ [STEP_PARAM]: String(step + 1) });
  const goPrev = () => navigate(-1);

  const copy = QUESTION_COPIES[step];
  const isFirstStep = step === FIRST_STEP;

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <CategoryStep
            value={answers.category}
            onChange={(category) => updateAnswer("category", category)}
            labelledBy={titleId}
          />
        );
      case 2:
        return (
          <BudgetStep
            value={answers.budget}
            onChange={(budget) => updateAnswer("budget", budget)}
            labelledBy={titleId}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.page}>
      <TopBarBack title="골목 추천" right={`${step}/${TOTAL_STEPS}`} />

      <main className={styles.body}>
        <SurveyProgress current={step} total={TOTAL_STEPS} />

        <div key={step} className={`${styles.question} ${styles[direction]}`}>
          {copy ? (
            <>
              <QuestionHeader titleId={titleId} {...copy} />
              {renderStepContent()}
            </>
          ) : (
            <ComingSoon title={`Q${step}`} />
          )}
        </div>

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
