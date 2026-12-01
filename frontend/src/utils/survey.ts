import {
  BUDGET_OPTIONS,
  CATEGORY_OPTIONS,
  OPERATION_TYPE_OPTIONS,
  PRIORITY_OPTIONS,
} from "../constants/survey";
import type { ChoiceOption, SurveyAnswers } from "../types/survey";
import { formatAreaName } from "./area";

export interface AnswerSummary {
  step: number;
  label: string;
  value: string;
}

function findLabel<T extends string>(
  options: ChoiceOption<T>[],
  value: T | null,
): string {
  return options.find((option) => option.value === value)?.label ?? "-";
}

export function summarizeAnswers(answers: SurveyAnswers): AnswerSummary[] {
  return [
    {
      step: 1,
      label: "업종",
      value: findLabel(CATEGORY_OPTIONS, answers.category),
    },
    {
      step: 2,
      label: "예산",
      value: findLabel(BUDGET_OPTIONS, answers.budget),
    },
    {
      step: 3,
      label: "지역",
      value: answers.area ? formatAreaName(answers.area) : "-",
    },
    {
      step: 4,
      label: "운영 형태",
      value: findLabel(OPERATION_TYPE_OPTIONS, answers.operationType),
    },
    {
      step: 5,
      label: "중요 요소",
      value: answers.priorities
        .map((priority) => findLabel(PRIORITY_OPTIONS, priority))
        .join(", "),
    },
  ];
}
