import type {
  BudgetOption,
  CategoryOption,
  OperationTypeOption,
  PriorityOption,
  QuestionCopy,
  SurveyAnswers,
} from "../types/survey";

export const TOTAL_STEPS = 5;

export const CONFIRM_COPY: QuestionCopy = {
  eyebrow: `CHECK · ${TOTAL_STEPS} CONDITIONS`,
  title: "이 조건으로\n골목을 찾을까요?",
  description: "조건은 나중에 마이페이지에서도 바꿀 수 있어요",
};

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
  5: {
    eyebrow: "Q5 · PRIORITY",
    title: "골목을 고를 때\n가장 중요한 건 뭔가요?",
    description:
      "최대 2개까지 고를 수 있어요. 고른 항목의 점수 비중이 2배로 올라가요",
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
  { value: "CAFE", label: "카페·디저트", shortLabel: "카페" },
  { value: "FOOD", label: "음식점", shortLabel: "음식점" },
  { value: "FASHION", label: "의류·잡화", shortLabel: "의류·잡화" },
  { value: "BEAUTY", label: "뷰티", shortLabel: "뷰티" },
  { value: "CRAFT", label: "공방·소품", shortLabel: "공방" },
  { value: "ETC", label: "기타", shortLabel: "기타" },
];

export const BUDGET_VALUES = [
  "UNDER_10M",
  "FROM_10M_TO_30M",
  "FROM_30M_TO_50M",
  "OVER_50M",
  "UNDECIDED",
] as const;

export const BUDGET_OPTIONS: BudgetOption[] = [
  { value: "UNDER_10M", label: "1,000만 원 이하", shortLabel: "1천만 원 이하" },
  {
    value: "FROM_10M_TO_30M",
    label: "1,000~3,000만 원",
    shortLabel: "1~3천만 원",
  },
  {
    value: "FROM_30M_TO_50M",
    label: "3,000~5,000만 원",
    shortLabel: "3~5천만 원",
  },
  { value: "OVER_50M", label: "5,000만 원 이상", shortLabel: "5천만 원 이상" },
  {
    value: "UNDECIDED",
    label: "아직 정하지 않았어요",
    shortLabel: "예산 미정",
  },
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

export const PRIORITY_VALUES = [
  "FOOT_TRAFFIC",
  "RENT",
  "COMPETITION",
  "YOUTH",
  "ACCESSIBILITY",
] as const;

export const PRIORITY_OPTIONS: PriorityOption[] = [
  {
    value: "FOOT_TRAFFIC",
    label: "유동인구",
    description: "사람이 많이 지나가는 곳",
  },
  { value: "RENT", label: "임대료", description: "초기 비용 부담이 적은 곳" },
  { value: "COMPETITION", label: "경쟁도", description: "같은 업종이 적은 곳" },
  {
    value: "YOUTH",
    label: "젊은 개성",
    description: "20·30대와 개인 매장이 많은 곳",
  },
  { value: "ACCESSIBILITY", label: "접근성", description: "역에서 가까운 곳" },
];

export const MAX_PRIORITIES = 2;

export const INITIAL_ANSWERS: SurveyAnswers = {
  category: null,
  budget: null,
  area: null,
  operationType: null,
  priorities: [],
};
