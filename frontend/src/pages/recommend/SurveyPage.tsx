import { useCallback, useId, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import Button from "../../components/Button";
import TopBarBack from "../../components/layout/TopBarBack";
import BudgetStep from "../../components/recommend/survey/BudgetStep";
import CategoryStep from "../../components/recommend/survey/CategoryStep";
import OperationTypeStep from "../../components/recommend/survey/OperationTypeStep";
import PriorityStep from "../../components/recommend/survey/PriorityStep";
import QuestionHeader from "../../components/recommend/survey/QuestionHeader";
import SurveyConfirm from "../../components/recommend/survey/SurveyConfirm";
import SurveyProgress from "../../components/recommend/survey/SurveyProgress";
import AreaSearchPanel from "../../components/recommend/survey/area/AreaSearchPanel";
import AreaStep from "../../components/recommend/survey/area/AreaStep";
import AnalyzingStep from "../../components/recommend/survey/analyzing/AnalyzingStep";
import { SEARCHABLE_AREAS } from "../../constants/areas";
import {
  INITIAL_ANSWERS,
  QUESTION_COPIES,
  TOTAL_STEPS,
} from "../../constants/survey";
import useAuth from "../../hooks/useAuth";
import { SURVEY_AREA_PARAM, toResultPath } from "../../routes/paths";
import { readLastConditions } from "../../storage/lastConditions";
import type { Area } from "../../types/area";
import type { SurveyAnswers } from "../../types/survey";
import styles from "./SurveyPage.module.css";

const FIRST_STEP = 1;
const AREA_STEP = 3;
const CONFIRM_STEP = TOTAL_STEPS + 1;
const CONFIRM_PARAM_VALUE = "confirm";
const STEP_PARAM = "step";
const SEARCH_PARAM = "search";
const EDIT_PARAM = "edit";
const ANALYZING_PARAM = "analyzing";

type StepDirection = "forward" | "backward";

function parseStep(raw: string | null): number {
  if (raw === CONFIRM_PARAM_VALUE) return CONFIRM_STEP;
  const step = Number(raw ?? FIRST_STEP);
  const isValid =
    Number.isInteger(step) && step >= FIRST_STEP && step <= TOTAL_STEPS;
  return isValid ? step : FIRST_STEP;
}

function toStepParam(step: number): string {
  return step === CONFIRM_STEP ? CONFIRM_PARAM_VALUE : String(step);
}

function isStepAnswered(step: number, answers: SurveyAnswers): boolean {
  switch (step) {
    case 1:
      return answers.category !== null;
    case 2:
      return answers.budget !== null;
    case 3:
      return answers.area !== null;
    case 4:
      return answers.operationType !== null;
    case 5:
      return answers.priorities.length > 0;
    default:
      return false;
  }
}

function getFurthestReachableStep(answers: SurveyAnswers): number {
  for (let step = FIRST_STEP; step <= TOTAL_STEPS; step++) {
    if (!isStepAnswered(step, answers)) return step;
  }
  return CONFIRM_STEP;
}

function findPresetArea(searchParams: URLSearchParams): Area | null {
  const areaId = searchParams.get(SURVEY_AREA_PARAM);
  return SEARCHABLE_AREAS.find((area) => area.id === areaId) ?? null;
}

function restoreAnswers(
  searchParams: URLSearchParams,
  userId: string | null,
): SurveyAnswers {
  const presetArea = findPresetArea(searchParams);
  if (presetArea) return { ...INITIAL_ANSWERS, area: presetArea };
  const isConfirmEntry =
    parseStep(searchParams.get(STEP_PARAM)) === CONFIRM_STEP &&
    searchParams.get(ANALYZING_PARAM) !== "1";
  if (!isConfirmEntry) return INITIAL_ANSWERS;
  return readLastConditions(userId) ?? INITIAL_ANSWERS;
}

function SurveyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [answers, setAnswers] = useState<SurveyAnswers>(() =>
    restoreAnswers(searchParams, user?.id ?? null),
  );
  const titleId = useId();

  const requestedStep = parseStep(searchParams.get(STEP_PARAM));
  const step = Math.min(requestedStep, getFurthestReachableStep(answers));
  const isConfirm = step === CONFIRM_STEP;
  const isEditing = !isConfirm && searchParams.get(EDIT_PARAM) === "1";
  const isAreaSearchOpen =
    step === AREA_STEP && searchParams.get(SEARCH_PARAM) === "1";
  const isAnalyzing = isConfirm && searchParams.get(ANALYZING_PARAM) === "1";

  const handleAnalysisComplete = useCallback(
    (recommendationId: string) =>
      navigate(toResultPath(recommendationId), { replace: true }),
    [navigate],
  );

  const [prevStep, setPrevStep] = useState(step);
  const [direction, setDirection] = useState<StepDirection>("forward");
  if (step !== prevStep) {
    setPrevStep(step);
    setDirection(step > prevStep ? "forward" : "backward");
  }

  if (requestedStep !== step) {
    return (
      <Navigate
        to={{ search: `?${STEP_PARAM}=${toStepParam(step)}` }}
        replace
      />
    );
  }

  const updateAnswer = <K extends keyof SurveyAnswers>(
    key: K,
    value: SurveyAnswers[K],
  ) => setAnswers((prev) => ({ ...prev, [key]: value }));

  const goToStep = (target: number) =>
    setSearchParams({ [STEP_PARAM]: toStepParam(target) });
  const goBack = () => navigate(-1);

  const editStep = (target: number) =>
    setSearchParams({ [STEP_PARAM]: String(target), [EDIT_PARAM]: "1" });

  const openAreaSearch = () =>
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set(SEARCH_PARAM, "1");
      return next;
    });

  const handleAreaSelect = (area: Area) => {
    updateAnswer("area", area);
    navigate(-1);
  };

  const requestRecommendation = () =>
    setSearchParams({
      [STEP_PARAM]: CONFIRM_PARAM_VALUE,
      [ANALYZING_PARAM]: "1",
    });

  if (isAnalyzing) {
    return (
      <AnalyzingStep answers={answers} onComplete={handleAnalysisComplete} />
    );
  }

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
      case 3:
        return (
          <AreaStep
            value={answers.area}
            onChange={(area) => updateAnswer("area", area)}
            onOpenSearch={openAreaSearch}
          />
        );
      case 4:
        return (
          <OperationTypeStep
            value={answers.operationType}
            onChange={(operationType) =>
              updateAnswer("operationType", operationType)
            }
            labelledBy={titleId}
          />
        );
      case 5:
        return (
          <PriorityStep
            value={answers.priorities}
            onChange={(priorities) => updateAnswer("priorities", priorities)}
            labelledBy={titleId}
          />
        );
      default:
        return null;
    }
  };

  const renderActions = () => {
    if (isConfirm) {
      return (
        <Button arrow onClick={requestRecommendation}>
          골목 추천 받기
        </Button>
      );
    }

    const isAnswered = isStepAnswered(step, answers);

    if (isEditing) {
      return (
        <Button disabled={!isAnswered} onClick={goBack}>
          수정 완료
        </Button>
      );
    }

    const isLastStep = step === TOTAL_STEPS;
    return (
      <>
        {step !== FIRST_STEP && (
          <Button
            variant="secondary"
            className={styles.prevButton}
            onClick={goBack}
          >
            이전
          </Button>
        )}
        <Button arrow disabled={!isAnswered} onClick={() => goToStep(step + 1)}>
          {isLastStep ? "조건 확인하기" : "다음"}
        </Button>
      </>
    );
  };

  return (
    <div className={styles.page}>
      <TopBarBack
        title={isAreaSearchOpen ? "지역 검색" : "골목 추천"}
        right={isConfirm ? undefined : `${step}/${TOTAL_STEPS}`}
      />

      <main className={styles.body}>
        {!isConfirm && <SurveyProgress current={step} total={TOTAL_STEPS} />}

        {isAreaSearchOpen ? (
          <AreaSearchPanel onSelect={handleAreaSelect} />
        ) : (
          <>
            <div
              key={step}
              className={`${styles.question} ${styles[direction]} ${isConfirm ? styles.confirm : ""}`}
            >
              {isConfirm ? (
                <SurveyConfirm answers={answers} onEdit={editStep} />
              ) : (
                <>
                  <QuestionHeader
                    titleId={titleId}
                    {...QUESTION_COPIES[step]}
                  />
                  {renderStepContent()}
                </>
              )}
            </div>

            <footer className={styles.actions}>{renderActions()}</footer>
          </>
        )}
      </main>
    </div>
  );
}

export default SurveyPage;
