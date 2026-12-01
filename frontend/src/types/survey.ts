import type {
  BUDGET_VALUES,
  CATEGORY_VALUES,
  OPERATION_TYPE_VALUES,
  PRIORITY_VALUES,
} from "../constants/survey";
import type { Area } from "./area";

export type Category = (typeof CATEGORY_VALUES)[number];
export type Budget = (typeof BUDGET_VALUES)[number];
export type OperationType = (typeof OPERATION_TYPE_VALUES)[number];
export type Priority = (typeof PRIORITY_VALUES)[number];

export interface SurveyAnswers {
  category: Category | null;
  budget: Budget | null;
  area: Area | null;
  operationType: OperationType | null;
  priorities: Priority[];
}

export interface QuestionCopy {
  eyebrow: string;
  title: string;
  description?: string;
}

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

export interface CategoryOption extends ChoiceOption<Category> {
  shortLabel: string;
}

export interface BudgetOption extends ChoiceOption<Budget> {
  shortLabel: string;
}

export interface OperationTypeOption extends ChoiceOption<OperationType> {
  description: string;
  period: string;
  periodLabel: string;
}

export interface PriorityOption extends ChoiceOption<Priority> {
  description: string;
}
