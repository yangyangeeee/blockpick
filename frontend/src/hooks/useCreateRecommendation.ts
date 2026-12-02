import { useEffect, useState } from "react";
import { isNetworkError } from "../api/client";
import { createRecommendation } from "../api/recommendations";
import { rememberGuestRecommendation } from "../storage/guestRecommendations";
import { writeLastConditions } from "../storage/lastConditions";
import type { SurveyAnswers } from "../types/survey";
import useAuth from "./useAuth";

type RequestState =
  | { status: "loading" }
  | { status: "success"; recommendationId: string }
  | { status: "error"; offline: boolean };

function useCreateRecommendation(answers: SurveyAnswers) {
  const [state, setState] = useState<RequestState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const { user } = useAuth();
  const userId = user?.id ?? null;

  useEffect(() => {
    const controller = new AbortController();

    createRecommendation(answers, controller.signal)
      .then(({ id }) => {
        writeLastConditions(userId, answers);
        if (!userId) rememberGuestRecommendation(id);
        setState({ status: "success", recommendationId: id });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ status: "error", offline: isNetworkError(error) });
        }
      });

    return () => controller.abort();
  }, [answers, attempt, userId]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  };

  return { state, retry };
}

export default useCreateRecommendation;
