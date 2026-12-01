import type { BUDGET_VALUES, CATEGORY_VALUES } from "../constants/survey";
import type { Area } from "./area";

export type Category = (typeof CATEGORY_VALUES)[number];
export type Budget = (typeof BUDGET_VALUES)[number];

export interface SurveyAnswers {
  category: Category | null;
  budget: Budget | null;
  area: Area | null;
}

export interface QuestionCopy {
  eyebrow: string;
  title: string;
  description?: string;
}

// 선택지 공통 형태 (value는 API로 보내는 값, label은 화면 문구)
export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

export type CategoryOption = ChoiceOption<Category>;
export type BudgetOption = ChoiceOption<Budget>;
