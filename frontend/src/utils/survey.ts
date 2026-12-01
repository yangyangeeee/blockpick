import {
  BUDGET_OPTIONS,
  CATEGORY_OPTIONS,
  OPERATION_TYPE_OPTIONS,
  PRIORITY_OPTIONS,
} from "../constants/survey";
import type { Category, ChoiceOption, SurveyAnswers } from "../types/survey";
import { formatAreaName } from "./area";

export function buildConditionTags(answers: SurveyAnswers): string[] {
  const category = CATEGORY_OPTIONS.find((o) => o.value === answers.category);
  const budget = BUDGET_OPTIONS.find((o) => o.value === answers.budget);
  const operationType = OPERATION_TYPE_OPTIONS.find(
    (o) => o.value === answers.operationType,
  );
  return [
    category?.shortLabel,
    budget?.shortLabel,
    answers.area?.name,
    operationType?.label,
  ].filter((tag): tag is string => Boolean(tag));
}

export function getCompetitorLabel(category: Category | null): string {
  const option = CATEGORY_OPTIONS.find((o) => o.value === category);
  if (!option || option.value === "ETC") return "경쟁 점포";
  return `경쟁 ${option.shortLabel}`;
}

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

export interface ConditionRow {
  label: string;
  value: string;
}

export function summarizeMyConditions(answers: SurveyAnswers): ConditionRow[] {
  const category = CATEGORY_OPTIONS.find((o) => o.value === answers.category);
  return [
    { label: "업종", value: category?.shortLabel ?? "-" },
    { label: "예산", value: findLabel(BUDGET_OPTIONS, answers.budget) },
    {
      label: "지역",
      value: answers.area ? formatAreaName(answers.area) : "-",
    },
    {
      label: "운영 형태",
      value: findLabel(OPERATION_TYPE_OPTIONS, answers.operationType),
    },
  ];
}

export function getCategoryShortLabel(category: Category | null) {
  return CATEGORY_OPTIONS.find((o) => o.value === category)?.shortLabel ?? null;
}

export function summarizeProfileConditions(answers: SurveyAnswers): string[] {
  const category = CATEGORY_OPTIONS.find((o) => o.value === answers.category);
  const operationType = OPERATION_TYPE_OPTIONS.find(
    (o) => o.value === answers.operationType,
  );
  return [
    category?.shortLabel,
    answers.area?.name,
    operationType?.label,
  ].filter((text): text is string => Boolean(text));
}
