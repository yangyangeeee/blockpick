import type {
  CategoryOption,
  QuestionCopy,
  SurveyAnswers,
} from "../types/survey";

export const TOTAL_STEPS = 5;

export const QUESTION_COPIES: Record<number, QuestionCopy> = {
  1: {
    eyebrow: "Q1 · CATEGORY",
    title: "어떤 업종으로\n창업할 계획인가요?",
    description: "업종마다 유동인구와 경쟁 점포를 다르게 계산해요",
  },
};

export const CATEGORY_VALUES = [
  "CAFE",
  "FOOD",
  "FASHION",
  "BEAUTY",
  "CRAFT",
  "ETC",
] as const;

export const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: "CAFE", label: "카페·디저트" },
  { value: "FOOD", label: "음식점" },
  { value: "FASHION", label: "의류·잡화" },
  { value: "BEAUTY", label: "뷰티" },
  { value: "CRAFT", label: "공방·소품" },
  { value: "ETC", label: "기타" },
];

export const INITIAL_ANSWERS: SurveyAnswers = {
  category: null,
};
