import { useEffect, useState } from "react";
import { createRecommendation } from "../api/recommendations";
import { writeLastConditions } from "../storage/lastConditions";
import type { SurveyAnswers } from "../types/survey";

type RequestState =
  | { status: "loading" }
  | { status: "success"; recommendationId: string }
  | { status: "error" };

function useCreateRecommendation(answers: SurveyAnswers) {
  const [state, setState] = useState<RequestState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    createRecommendation(answers, controller.signal)
      .then(({ id }) => {
        writeLastConditions(answers);
        setState({ status: "success", recommendationId: id });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });

    return () => controller.abort();
  }, [answers, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  };

  return { state, retry };
}

export default useCreateRecommendation;
