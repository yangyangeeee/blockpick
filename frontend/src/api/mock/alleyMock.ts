import { DAYS_OF_WEEK } from "../../constants/alley";
import { SEARCHABLE_AREAS } from "../../constants/areas";
import type { AlleyDetail, HourRange } from "../../types/alley";
import type { Area } from "../../types/area";
import type { AlleyRecommendation } from "../../types/recommendation";
import type { Category } from "../../types/survey";
import { getWeekendAverage } from "../../utils/alley";

const MAPO_DISTRICT_CODE = "11440";
const FOOT_TRAFFIC_PERIOD = "2026 Q3";
const ANALYSIS_RADIUS_METERS = 300;

const COMPETITOR_RATIO: Record<Category, number> = {
  CAFE: 1,
  FOOD: 1.6,
  FASHION: 0.7,
  BEAUTY: 0.5,
  CRAFT: 0.3,
  ETC: 3,
};

const DISTRICT_NAMES_EN: Record<string, string> = {
  "11110": "Jongno-gu",
  "11140": "Jung-gu",
  "11170": "Yongsan-gu",
  "11200": "Seongdong-gu",
  "11215": "Gwangjin-gu",
  "11230": "Dongdaemun-gu",
  "11260": "Jungnang-gu",
  "11290": "Seongbuk-gu",
  "11305": "Gangbuk-gu",
  "11320": "Dobong-gu",
  "11350": "Nowon-gu",
  "11380": "Eunpyeong-gu",
  "11410": "Seodaemun-gu",
  "11440": "Mapo-gu",
  "11470": "Yangcheon-gu",
  "11500": "Gangseo-gu",
  "11530": "Guro-gu",
  "11545": "Geumcheon-gu",
  "11560": "Yeongdeungpo-gu",
  "11590": "Dongjak-gu",
  "11620": "Gwanak-gu",
  "11650": "Seocho-gu",
  "11680": "Gangnam-gu",
  "11710": "Songpa-gu",
  "11740": "Gangdong-gu",
};

interface MockAlley {
  alleyId: string;
  name: string;
  address: string;
  districtCode: string;
  score: number;
  summary: string;
  reason: string;
  monthlyRent: number;
  cafeCount: number;
  dailyCounts: number[];
  peakHours: HourRange;
  keywords: string[];
}

const MAPO_ALLEYS: MockAlley[] = [
  {
    alleyId: "mock-hongdae-walk",
    name: "홍대 걷고 싶은 거리",
    address: "마포구 홍익로",
    districtCode: MAPO_DISTRICT_CODE,
    score: 92,
    summary: "2030 유동인구가 가장 많아요",
    reason:
      "2030 유동인구가 많고 카페 경쟁은 중간 수준이에요. 다만 주말에 사람이 몰려 평일 매출은 낮을 수 있어요.",
    monthlyRent: 300,
    cafeCount: 12,
    dailyCounts: [13600, 12000, 13900, 15000, 19500, 26000, 24000],
    peakHours: { start: 19, end: 21 },
    keywords: ["2030 타겟", "SNS 핫플", "주말 집중", "카페 거리"],
  },
  {
    alleyId: "mock-yeonnam-forest",
    name: "연남 경의선숲길",
    address: "마포구 연남동",
    districtCode: MAPO_DISTRICT_CODE,
    score: 88,
    summary: "산책 동선이 길어 머무는 시간이 길어요",
    reason:
      "산책하며 머무는 시간이 길어 체류형 업종에 유리해요. 평일 저녁에도 유동인구가 꾸준해요.",
    monthlyRent: 260,
    cafeCount: 9,
    dailyCounts: [11000, 10500, 11500, 12000, 14000, 19000, 17000],
    peakHours: { start: 15, end: 18 },
    keywords: ["산책 동선", "체류형", "평일 저녁", "감성 소품"],
  },
  {
    alleyId: "mock-mangwon-poeun",
    name: "망원 포은로",
    address: "마포구 망원동",
    districtCode: MAPO_DISTRICT_CODE,
    score: 81,
    summary: "임대료가 낮아 초기 부담이 적어요",
    reason:
      "주변보다 임대료가 낮아 초기 비용 부담이 적어요. 동네 단골 위주라 홍보에 시간이 걸릴 수 있어요.",
    monthlyRent: 180,
    cafeCount: 5,
    dailyCounts: [6500, 6000, 6200, 6800, 7500, 9500, 8500],
    peakHours: { start: 11, end: 13 },
    keywords: ["동네 단골", "망원시장", "낮은 임대료", "1인 가구"],
  },
];

const GENERIC_ALLEY_ID = /^mock-(.+)-(\d+)$/;

function buildGenericAlley(area: Area, index: number): MockAlley {
  return {
    ...MAPO_ALLEYS[index],
    alleyId: `mock-${area.id}-${index + 1}`,
    name: `${area.name} 골목 ${index + 1}`,
    address: area.kind === "DISTRICT" ? area.name : area.districtName,
    districtCode: area.districtCode,
  };
}

export function findMockAlleysByArea(area: Area): MockAlley[] {
  if (area.districtCode === MAPO_DISTRICT_CODE) return MAPO_ALLEYS;
  return MAPO_ALLEYS.map((_, index) => buildGenericAlley(area, index));
}

function findMockAlley(alleyId: string): MockAlley | null {
  const mapoAlley = MAPO_ALLEYS.find((alley) => alley.alleyId === alleyId);
  if (mapoAlley) return mapoAlley;

  const match = GENERIC_ALLEY_ID.exec(alleyId);
  if (!match) return null;
  const area = SEARCHABLE_AREAS.find((a) => a.id === match[1]);
  const index = Number(match[2]) - 1;
  if (!area || !MAPO_ALLEYS[index]) return null;
  return buildGenericAlley(area, index);
}

function getCompetitorCount(alley: MockAlley, category: Category | null) {
  return Math.round(alley.cafeCount * COMPETITOR_RATIO[category ?? "ETC"]);
}

function toDailyFootTraffic(alley: MockAlley) {
  return DAYS_OF_WEEK.map((day, index) => ({
    day,
    count: alley.dailyCounts[index],
  }));
}

export function toMockRecommendation(
  alley: MockAlley,
  rank: number,
  category: Category | null,
): AlleyRecommendation {
  return {
    alleyId: alley.alleyId,
    rank,
    name: alley.name,
    address: alley.address,
    score: alley.score,
    summary: alley.summary,
    reason: alley.reason,
    metrics: {
      weekendFootTraffic: getWeekendAverage(toDailyFootTraffic(alley)),
      competitorCount: getCompetitorCount(alley, category),
      monthlyRent: alley.monthlyRent,
    },
    photoUrl: null,
  };
}

export function loadMockAlleyDetail(
  alleyId: string,
  category: Category | null,
): AlleyDetail | null {
  const alley = findMockAlley(alleyId);
  if (!alley) return null;
  return {
    alleyId: alley.alleyId,
    name: alley.name,
    address: alley.address,
    districtNameEn: DISTRICT_NAMES_EN[alley.districtCode] ?? "Seoul",
    description: alley.summary,
    photoUrl: null,
    dailyFootTraffic: toDailyFootTraffic(alley),
    footTrafficPeriod: FOOT_TRAFFIC_PERIOD,
    peakHours: alley.peakHours,
    competitorCount: getCompetitorCount(alley, category),
    analysisRadiusMeters: ANALYSIS_RADIUS_METERS,
    keywords: alley.keywords,
  };
}
