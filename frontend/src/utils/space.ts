import { CATEGORY_OPTIONS } from "../constants/survey";
import type { BudgetEstimate } from "../types/space";
import type { SurveyAnswers } from "../types/survey";

const MONTHS_IN_YEAR = 12;

export function formatMoveIn(today: Date): string {
  const first = ((today.getMonth() + 1) % MONTHS_IN_YEAR) + 1;
  const second = (first % MONTHS_IN_YEAR) + 1;
  return `${first}~${second}월 입주`;
}

export function buildInquiryTags(
  answers: SurveyAnswers,
  estimate: BudgetEstimate | null,
  today = new Date(),
): string[] {
  const category = CATEGORY_OPTIONS.find((o) => o.value === answers.category);
  return [
    category?.shortLabel,
    "1층",
    estimate && `${estimate.pyeong}평 내외`,
    estimate && `월세 ${estimate.monthlyBudget}만 이하`,
    formatMoveIn(today),
  ].filter((tag): tag is string => Boolean(tag));
}

export function formatSignedChange(value: number, unit: string): string {
  const sign = value > 0 ? "+" : "";
  return `전분기 ${sign}${value}${unit}`;
}

export function toSmsLink(phone: string | null, message: string): string {
  return `sms:${phone ?? ""}?body=${encodeURIComponent(message)}`;
}

export function toKakaoMapSearchLink(query: string): string {
  return `https://map.kakao.com/?q=${encodeURIComponent(query)}`;
}
