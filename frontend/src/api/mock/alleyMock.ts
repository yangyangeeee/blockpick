import { DAYS_OF_WEEK } from "../../constants/alley";
import { SEARCHABLE_AREAS } from "../../constants/areas";
import { CATEGORY_OPTIONS } from "../../constants/survey";
import type {
  AlleyDetail,
  HourRange,
  WeeklyAlleys,
  WeeklyRanking,
} from "../../types/alley";
import type { Area } from "../../types/area";
import type { RankChange } from "../../types/search";
import type { AlleyRecommendation } from "../../types/recommendation";
import type { Budget, Category, SurveyAnswers } from "../../types/survey";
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

export interface MockAlley {
  alleyId: string;
  name: string;
  address: string;
  districtCode: string;
  score: number;
  weeklyScore: number;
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
    weeklyScore: 85,
    summary: "2030 유동인구가 가장 많아요",
    reason:
      "2030 유동인구가 많고 카페 경쟁은 중간 수준이에요. 다만 주말에 사람이 몰려 평일 매출은 낮을 수 있어요.",
    monthlyRent: 300,
    cafeCount: 12,
    dailyCounts: [13600, 12000, 13900, 15000, 19500, 26000, 24000],
    peakHours: { start: 19, end: 21 },
    keywords: ["2030 타겟", "SNS 핫플", "주말 집중", "카페 거리", "대학가"],
  },
  {
    alleyId: "mock-yeonnam-forest",
    name: "연남 경의선숲길",
    address: "마포구 연남동",
    districtCode: MAPO_DISTRICT_CODE,
    score: 88,
    weeklyScore: 88,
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
    weeklyScore: 81,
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

const OTHER_ALLEYS: MockAlley[] = [
  {
    alleyId: "mock-seongsu-yeonmujang",
    name: "성수 연무장길",
    address: "성동구 성수동2가",
    districtCode: "11200",
    score: 90,
    weeklyScore: 94,
    summary:
      "팝업 성지에서 정식 매장으로 넘어가는 브랜드가 가장 많은 골목이에요.",
    reason:
      "팝업 매장이 정식 매장으로 자리 잡는 비율이 높아요. 다만 임대료가 빠르게 오르고 있어요.",
    monthlyRent: 420,
    cafeCount: 15,
    dailyCounts: [15000, 14000, 15500, 16500, 21000, 30000, 27000],
    peakHours: { start: 13, end: 17 },
    keywords: ["팝업 성지", "브랜드 쇼룸", "2030 타겟", "주말 집중"],
  },
  {
    alleyId: "mock-ikseon",
    name: "익선동 골목",
    address: "종로구 익선동",
    districtCode: "11110",
    score: 79,
    weeklyScore: 79,
    summary: "한옥 골목이라 분위기 있는 공간을 찾는 손님이 많아요.",
    reason:
      "한옥 골목 특유의 분위기로 체류 시간이 길어요. 공간이 좁아 좌석 수는 적을 수 있어요.",
    monthlyRent: 280,
    cafeCount: 11,
    dailyCounts: [9000, 8500, 9200, 9800, 13000, 18500, 16500],
    peakHours: { start: 14, end: 18 },
    keywords: ["한옥 골목", "데이트 코스", "외국인 관광", "체류형"],
  },
  {
    alleyId: "mock-euljiro-3ga",
    name: "을지로 3가",
    address: "중구 을지로동",
    districtCode: "11140",
    score: 76,
    weeklyScore: 76,
    summary: "직장인 저녁 수요와 힙지로 방문객이 함께 있어요.",
    reason:
      "평일 저녁 직장인 수요가 꾸준해요. 주말에는 유동인구가 평일보다 적어요.",
    monthlyRent: 220,
    cafeCount: 8,
    dailyCounts: [14000, 14500, 15000, 15500, 16000, 9000, 7000],
    peakHours: { start: 18, end: 21 },
    keywords: ["직장인 상권", "힙지로", "평일 저녁", "노포"],
  },
  {
    alleyId: "mock-seongsu-cafe",
    name: "성수 카페거리",
    address: "성동구 성수동1가",
    districtCode: "11200",
    score: 87,
    weeklyScore: 89,
    summary: "대형 카페가 모여 있어 주말 방문객이 많아요.",
    reason: "카페 방문 목적의 유동인구가 많아요. 같은 업종 경쟁이 치열해요.",
    monthlyRent: 380,
    cafeCount: 22,
    dailyCounts: [12000, 11500, 12500, 13000, 17000, 26000, 24000],
    peakHours: { start: 13, end: 17 },
    keywords: ["카페 거리", "주말 핫플", "2030 타겟", "SNS 핫플"],
  },
  {
    alleyId: "mock-seongsu-station",
    name: "성수역 2번 출구 일대",
    address: "성동구 성수동2가",
    districtCode: "11200",
    score: 82,
    weeklyScore: 83,
    summary: "역과 가까워 평일 직장인 수요가 꾸준해요.",
    reason: "출근·점심 시간 직장인 수요가 꾸준해요. 주말에는 조금 한산해요.",
    monthlyRent: 340,
    cafeCount: 14,
    dailyCounts: [18000, 18500, 19000, 19000, 17500, 12000, 9000],
    peakHours: { start: 12, end: 14 },
    keywords: ["역세권", "직장인", "평일 점심", "테이크아웃"],
  },
  {
    alleyId: "mock-ttukseom-forest",
    name: "뚝섬 서울숲길",
    address: "성동구 성수동1가",
    districtCode: "11200",
    score: 79,
    weeklyScore: 80,
    summary: "서울숲 산책객이 머무는 조용한 골목이에요.",
    reason: "공원 산책객이 꾸준하고 분위기가 조용해요. 저녁 유동인구는 적어요.",
    monthlyRent: 300,
    cafeCount: 10,
    dailyCounts: [8000, 7500, 8200, 8800, 11000, 17000, 16000],
    peakHours: { start: 14, end: 17 },
    keywords: ["산책", "조용한 골목", "반려견", "브런치"],
  },
  {
    alleyId: "mock-seongsu-shoes",
    name: "성수 수제화거리",
    address: "성동구 성수동2가",
    districtCode: "11200",
    score: 76,
    weeklyScore: 77,
    summary: "공방이 많고 주변보다 임대료가 낮아요.",
    reason:
      "제조 공방이 많아 공방·소품 업종과 잘 어울려요. 임대료도 낮은 편이에요.",
    monthlyRent: 210,
    cafeCount: 6,
    dailyCounts: [7000, 6800, 7200, 7400, 8000, 9500, 8000],
    peakHours: { start: 11, end: 15 },
    keywords: ["공방", "임대료 낮은", "제조업", "동네 단골"],
  },
  {
    alleyId: "mock-seongsu-atelier",
    name: "성수 아뜰리에길",
    address: "성동구 성수동2가",
    districtCode: "11200",
    score: 73,
    weeklyScore: 74,
    summary: "작은 갤러리와 쇼룸이 모인 소규모 골목이에요.",
    reason:
      "작은 갤러리와 쇼룸이 많아 브랜드 공간에 어울려요. 유동인구는 적은 편이에요.",
    monthlyRent: 240,
    cafeCount: 7,
    dailyCounts: [5000, 4800, 5200, 5500, 7000, 11000, 10000],
    peakHours: { start: 14, end: 18 },
    keywords: ["갤러리", "소규모", "브랜드 쇼룸", "조용한 골목"],
  },
];

export const ALL_NAMED_ALLEYS = [...MAPO_ALLEYS, ...OTHER_ALLEYS];

const WEEKLY_ALLEY_IDS: string[] = [
  "mock-seongsu-yeonmujang",
  "mock-yeonnam-forest",
  "mock-mangwon-poeun",
  "mock-ikseon",
  "mock-euljiro-3ga",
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
  const namedAlley = ALL_NAMED_ALLEYS.find(
    (alley) => alley.alleyId === alleyId,
  );
  if (namedAlley) return namedAlley;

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

export function toDailyFootTraffic(alley: MockAlley) {
  return DAYS_OF_WEEK.map((day, index) => ({
    day,
    count: alley.dailyCounts[index],
  }));
}

const RENT_LIMIT_BY_BUDGET: Partial<Record<Budget, number>> = {
  UNDER_10M: 200,
  FROM_10M_TO_30M: 350,
  FROM_30M_TO_50M: 500,
};

const PERCENT = 100;
const LOW_COMPETITION_MAX = 8;
const MID_COMPETITION_MAX = 15;

function describeCompetition(count: number): string {
  if (count <= LOW_COMPETITION_MAX) return "적음";
  if (count <= MID_COMPETITION_MAX) return "중간";
  return "많음";
}

function getWeekendTopPercent(alley: MockAlley): number {
  const weekend = (a: MockAlley) => getWeekendAverage(toDailyFootTraffic(a));
  const ranked = [...ALL_NAMED_ALLEYS].sort((a, b) => weekend(b) - weekend(a));
  const index = ranked.findIndex((a) => a.name === alley.name);
  const rank = index === -1 ? ranked.length : index + 1;
  return Math.ceil((rank / ranked.length) * PERCENT);
}

function buildHighlights(alley: MockAlley, answers: SurveyAnswers): string[] {
  const competitorCount = getCompetitorCount(alley, answers.category);
  const categoryLabel =
    CATEGORY_OPTIONS.find((o) => o.value === answers.category)?.shortLabel ??
    "같은 업종";
  const highlights = [
    `주말 유동인구 상위 ${getWeekendTopPercent(alley)}%`,
    `${categoryLabel} 경쟁 점포 ${competitorCount}곳 (${describeCompetition(competitorCount)})`,
  ];
  const rentLimit = answers.budget && RENT_LIMIT_BY_BUDGET[answers.budget];
  if (rentLimit) {
    highlights.push(
      alley.monthlyRent <= rentLimit
        ? "월 임대료 예산 범위 안"
        : "월 임대료가 예산보다 높음",
    );
  }
  return highlights;
}

export function findMockReason(alleyId: string): string | null {
  return findMockAlley(alleyId)?.reason ?? null;
}

export function toMockRecommendation(
  alley: MockAlley,
  rank: number,
  answers: SurveyAnswers,
  withReason: boolean,
): AlleyRecommendation {
  const { category } = answers;
  return {
    alleyId: alley.alleyId,
    rank,
    name: alley.name,
    address: alley.address,
    score: alley.score,
    summary: alley.summary,
    reason: withReason ? alley.reason : null,
    highlights: buildHighlights(alley, answers),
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
    weeklyScore: alley.weeklyScore,
    photoUrl: null,
    dailyFootTraffic: toDailyFootTraffic(alley),
    footTrafficPeriod: FOOT_TRAFFIC_PERIOD,
    peakHours: alley.peakHours,
    competitorCount: getCompetitorCount(alley, category),
    analysisRadiusMeters: ANALYSIS_RADIUS_METERS,
    keywords: alley.keywords,
  };
}

export function getWeekStartDate(today: Date): string {
  const monday = new Date(today);
  const daysSinceMonday = (today.getDay() + 6) % 7;
  monday.setDate(today.getDate() - daysSinceMonday);
  const month = String(monday.getMonth() + 1).padStart(2, "0");
  const date = String(monday.getDate()).padStart(2, "0");
  return `${monday.getFullYear()}-${month}-${date}`;
}

export function loadMockWeeklyAlleys(): WeeklyAlleys {
  const weeklyAlleys = ALL_NAMED_ALLEYS.filter((alley) =>
    WEEKLY_ALLEY_IDS.includes(alley.alleyId),
  ).sort((a, b) => b.weeklyScore - a.weeklyScore);
  const alleys = weeklyAlleys.map((alley, index) => {
    return {
      alleyId: alley.alleyId,
      rank: index + 1,
      name: alley.name,
      address: alley.address,
      score: alley.weeklyScore,
      summary: alley.summary,
      photoUrl: null,
    };
  });
  return { weekStartDate: getWeekStartDate(new Date()), alleys };
}

const SEOUL_NAME = "서울";
const SEOUL_ALLEY_COUNT = 1012;
const CATEGORY_SCORE_SPREAD = 9;

const MOCK_RANK_CHANGES: Record<string, RankChange> = {
  "mock-hongdae-walk": 1,
  "mock-yeonnam-forest": 2,
  "mock-mangwon-poeun": "NEW",
  "mock-ikseon": -1,
  "mock-euljiro-3ga": -1,
};

function findDistrictArea(districtCode: string) {
  return SEARCHABLE_AREAS.find(
    (area) => area.kind === "DISTRICT" && area.districtCode === districtCode,
  );
}

function getCategoryScore(alley: MockAlley, category: Category | null) {
  if (!category) return alley.weeklyScore;
  const seed = [...`${alley.alleyId}${category}`].reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );
  const offset = (seed % CATEGORY_SCORE_SPREAD) - (CATEGORY_SCORE_SPREAD >> 1);
  return alley.weeklyScore + offset;
}

export function listMockRankingDistricts() {
  const codes = new Set(ALL_NAMED_ALLEYS.map((alley) => alley.districtCode));
  return [...codes]
    .map((code) => findDistrictArea(code))
    .filter((area) => area !== undefined)
    .map((area) => ({ code: area.districtCode, name: area.name }));
}

export function loadMockWeeklyRanking(
  category: Category | null,
  districtCode: string | null,
): WeeklyRanking {
  const district = districtCode ? findDistrictArea(districtCode) : undefined;
  const alleys = ALL_NAMED_ALLEYS.filter(
    (alley) => !district || alley.districtCode === district.districtCode,
  )
    .map((alley) => ({ alley, score: getCategoryScore(alley, category) }))
    .sort((a, b) => b.score - a.score)
    .map(({ alley, score }, index) => ({
      alleyId: alley.alleyId,
      rank: index + 1,
      name: alley.name,
      districtName: findDistrictArea(alley.districtCode)?.name ?? "",
      score,
      rankChange: MOCK_RANK_CHANGES[alley.alleyId] ?? 0,
      photoUrl: null,
    }));
  return {
    weekStartDate: getWeekStartDate(new Date()),
    regionName: district?.name ?? SEOUL_NAME,
    totalCount: district?.alleyCount ?? SEOUL_ALLEY_COUNT,
    alleys,
  };
}
