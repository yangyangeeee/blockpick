import type {
  BudgetOption,
  CategoryOption,
  OperationTypeOption,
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
  2: {
    eyebrow: "Q2 · BUDGET",
    title: "초기 창업 예산은\n어느 정도인가요?",
    description: "보증금과 인테리어를 포함한 총액 기준이에요",
  },
  3: {
    eyebrow: "Q3 · AREA",
    title: "창업을 희망하는\n지역은 어디인가요?",
  },
  4: {
    eyebrow: "Q4 · TYPE",
    title: "어떤 형태로\n운영할 계획인가요?",
    description: "기간에 따라 임대 조건과 유동인구 기준이 달라져요",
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

export const BUDGET_VALUES = [
  "UNDER_10M",
  "FROM_10M_TO_30M",
  "FROM_30M_TO_50M",
  "OVER_50M",
  "UNDECIDED",
] as const;

export const BUDGET_OPTIONS: BudgetOption[] = [
  { value: "UNDER_10M", label: "1,000만 원 이하" },
  { value: "FROM_10M_TO_30M", label: "1,000~3,000만 원" },
  { value: "FROM_30M_TO_50M", label: "3,000~5,000만 원" },
  { value: "OVER_50M", label: "5,000만 원 이상" },
  { value: "UNDECIDED", label: "아직 정하지 않았어요" },
];

export const OPERATION_TYPE_VALUES = [
  "POPUP",
  "TEMPORARY",
  "PERMANENT",
] as const;

export const OPERATION_TYPE_OPTIONS: OperationTypeOption[] = [
  {
    value: "POPUP",
    label: "팝업스토어",
    description: "브랜드 반응을 빠르게 테스트할 때",
    period: "1–3M",
    periodLabel: "1~3개월",
  },
  {
    value: "TEMPORARY",
    label: "임시 매장",
    description: "팝업에서 정식 매장으로 넘어가기 전",
    period: "3–12M",
    periodLabel: "3~12개월",
  },
  {
    value: "PERMANENT",
    label: "정식 매장",
    description: "한 자리에서 오래 운영할 때",
    period: "12M+",
    periodLabel: "12개월 이상",
  },
];

export const INITIAL_ANSWERS: SurveyAnswers = {
  category: null,
  budget: null,
  area: null,
  operationType: null,
};
