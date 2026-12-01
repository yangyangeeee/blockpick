import type { CATEGORY_VALUES } from "../constants/survey";

export type Category = (typeof CATEGORY_VALUES)[number];

export interface SurveyAnswers {
  category: Category | null;
}

export interface QuestionCopy {
  eyebrow: string;
  title: string;
  description: string;
}

export interface CategoryOption {
  value: Category;
  label: string;
}
