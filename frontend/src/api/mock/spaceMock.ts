import { CATEGORY_OPTIONS } from "../../constants/survey";
import type {
  BudgetEstimate,
  InquiryDraft,
  RealEstateAgent,
  RentStats,
  SpaceOverview,
} from "../../types/space";
import type { Budget, SurveyAnswers } from "../../types/survey";
import { formatMoveIn, toKakaoMapSearchLink } from "../../utils/space";
import { loadMockAlleyDetail } from "./alleyMock";

const SEARCH_RADIUS_METERS = 500;
const RENT_QUARTER = "2026 3Q";
const CLOSURE_PERIOD_MONTHS = 3;
const SQM_PER_PYEONG = 3.3058;
const FAIL_AGENTS_KEY = "blockpick:mock-fail-agents";
const FAIL_INQUIRY_KEY = "blockpick:mock-fail-inquiry";

const MONTHLY_RENT_BUDGET: Partial<Record<Budget, number>> = {
  UNDER_10M: 80,
  FROM_10M_TO_30M: 150,
  FROM_30M_TO_50M: 250,
  OVER_50M: 400,
};

type RegionStats = Omit<RentStats, "quarter" | "closurePeriodMonths">;

const RENT_STATS_BY_DISTRICT: Record<string, RegionStats> = {
  "Mapo-gu": {
    regionName: "연남·홍대 상권",
    vacancyRate: 6.2,
    vacancyRateChange: -0.4,
    rentPerSqm: 5.8,
    rentChangeRate: 0.1,
    recentClosures: 12,
  },
  "Seongdong-gu": {
    regionName: "성수 상권",
    vacancyRate: 4.8,
    vacancyRateChange: -0.2,
    rentPerSqm: 7.1,
    rentChangeRate: 1.4,
    recentClosures: 9,
  },
  "Jongno-gu": {
    regionName: "익선·종로 상권",
    vacancyRate: 8.9,
    vacancyRateChange: 0.6,
    rentPerSqm: 6.4,
    rentChangeRate: -0.3,
    recentClosures: 15,
  },
};

const DEFAULT_REGION_STATS: Omit<RegionStats, "regionName"> = {
  vacancyRate: 7.5,
  vacancyRateChange: 0.2,
  rentPerSqm: 4.6,
  rentChangeRate: 0,
  recentClosures: 8,
};

const AGENT_SUFFIXES = [
  "공인중개사사무소",
  "부동산",
  "공인중개사",
  "부동산중개",
  "상가전문 공인중개사",
];
const AGENT_DISTANCES = [120, 210, 340, 410, 480];

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function shouldFailAgents(): boolean {
  return readFlag(FAIL_AGENTS_KEY);
}

function buildRentStats(districtNameEn: string, districtName: string) {
  const stats = RENT_STATS_BY_DISTRICT[districtNameEn] ?? {
    ...DEFAULT_REGION_STATS,
    regionName: `${districtName} 상권`,
  };
  return {
    ...stats,
    quarter: RENT_QUARTER,
    closurePeriodMonths: CLOSURE_PERIOD_MONTHS,
  };
}

function estimateArea(
  budget: Budget | null,
  rentPerSqm: number | null,
): BudgetEstimate | null {
  const monthlyBudget = budget ? MONTHLY_RENT_BUDGET[budget] : undefined;
  if (!monthlyBudget || !rentPerSqm) return null;
  const areaSqm = Math.round(monthlyBudget / rentPerSqm);
  return {
    monthlyBudget,
    areaSqm,
    pyeong: Math.round(areaSqm / SQM_PER_PYEONG),
  };
}

export function loadMockSpaceOverview(
  alleyId: string,
  budget: Budget | null,
): SpaceOverview | null {
  const detail = loadMockAlleyDetail(alleyId, null);
  if (!detail) return null;
  const districtName = detail.address.split(" ")[0];
  const rentStats = buildRentStats(detail.districtNameEn, districtName);
  return {
    alleyId,
    alleyName: detail.name,
    districtNameEn: detail.districtNameEn,
    radiusMeters: SEARCH_RADIUS_METERS,
    rentStats,
    budgetEstimate: estimateArea(budget, rentStats.rentPerSqm),
  };
}

export function loadMockAgents(alleyId: string): RealEstateAgent[] | null {
  const detail = loadMockAlleyDetail(alleyId, null);
  if (!detail) return null;
  const prefix = detail.name.slice(0, 2);
  const roadName = detail.address.split(" ").slice(1).join(" ");
  return AGENT_SUFFIXES.map((suffix, index) => {
    const name = `${prefix}◯◯${suffix}`;
    return {
      id: `${alleyId}-agent-${index + 1}`,
      name,
      distanceMeters: AGENT_DISTANCES[index],
      roadName,
      phone: `02-000-000${index + 1}`,
      placeUrl: toKakaoMapSearchLink(name),
    };
  });
}

interface MessageParts {
  alley: string;
  category: string;
  space: string;
  moveIn: string;
}

const AI_MESSAGE_VARIANTS = [
  ({ alley, category, space, moveIn }: MessageParts) =>
    `안녕하세요. ${alley} 근처에서 ${category} 창업할 자리를 찾고 있어요.\n1층 ${space}로 ${moveIn} 가능한 공간이 있을까요? 권리금 여부도 함께 알려 주시면 감사하겠습니다.`,
  ({ alley, category, space, moveIn }: MessageParts) =>
    `안녕하세요, ${alley} 주변에서 ${category} 매장을 준비하는 예비 창업자예요.\n${moveIn} 기준으로 1층 ${space} 매물이 있는지 궁금해요. 보증금과 권리금 조건도 알려 주시면 감사하겠습니다.`,
];

function buildTemplateMessage({ alley, category, space }: MessageParts) {
  return `안녕하세요. ${alley} 근처 1층 상가를 찾고 있어요. ${category} 창업 예정이고, ${space} 매물이 있으면 연락 부탁드립니다.`;
}

function describeSpace(estimate: BudgetEstimate | null): string {
  if (!estimate) return "작은 평수";
  const { pyeong, areaSqm, monthlyBudget } = estimate;
  return `${pyeong}평(${areaSqm}㎡) 내외, 월세 ${monthlyBudget}만 원 이하`;
}

export function createMockInquiryDraft(
  alleyName: string,
  answers: SurveyAnswers,
  estimate: BudgetEstimate | null,
  attempt: number,
): InquiryDraft {
  const category = CATEGORY_OPTIONS.find((o) => o.value === answers.category);
  const parts: MessageParts = {
    alley: alleyName,
    category: category?.shortLabel ?? "",
    space: describeSpace(estimate),
    moveIn: formatMoveIn(new Date()),
  };
  if (readFlag(FAIL_INQUIRY_KEY)) {
    return { message: buildTemplateMessage(parts), source: "template" };
  }
  const variant = AI_MESSAGE_VARIANTS[attempt % AI_MESSAGE_VARIANTS.length];
  return { message: variant(parts), source: "ai" };
}
