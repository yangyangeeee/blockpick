import type { Area } from "../../types/area";
import type {
  AlleyRecommendation,
  Recommendation,
} from "../../types/recommendation";
import type { SurveyAnswers } from "../../types/survey";

// 백엔드 추천 API 연결 후 삭제
export const MOCK_RESPONSE_DELAY_MS = 4000;

const STORAGE_PREFIX = "blockpick:mock-recommendation:";

const MAPO_ALLEYS: Omit<AlleyRecommendation, "rank">[] = [
  {
    alleyId: "mock-hongdae-walk",
    name: "홍대 걷고 싶은 거리",
    address: "마포구 홍익로",
    score: 92,
    summary: "2030 유동인구가 가장 많아요",
    reason:
      "2030 유동인구가 많고 카페 경쟁은 중간 수준이에요. 다만 주말에 사람이 몰려 평일 매출은 낮을 수 있어요.",
    metrics: {
      weekendFootTraffic: 25000,
      competitorCount: 12,
      monthlyRent: 300,
    },
    photoUrl: null,
  },
  {
    alleyId: "mock-yeonnam-forest",
    name: "연남 경의선숲길",
    address: "마포구 연남동",
    score: 88,
    summary: "산책 동선이 길어 머무는 시간이 길어요",
    reason:
      "산책하며 머무는 시간이 길어 체류형 업종에 유리해요. 평일 저녁에도 유동인구가 꾸준해요.",
    metrics: {
      weekendFootTraffic: 18000,
      competitorCount: 9,
      monthlyRent: 260,
    },
    photoUrl: null,
  },
  {
    alleyId: "mock-mangwon-poeun",
    name: "망원 포은로",
    address: "마포구 망원동",
    score: 81,
    summary: "임대료가 낮아 초기 부담이 적어요",
    reason:
      "주변보다 임대료가 낮아 초기 비용 부담이 적어요. 동네 단골 위주라 홍보에 시간이 걸릴 수 있어요.",
    metrics: { weekendFootTraffic: 9000, competitorCount: 5, monthlyRent: 180 },
    photoUrl: null,
  },
];

function buildGenericAlleys(area: Area): Omit<AlleyRecommendation, "rank">[] {
  return MAPO_ALLEYS.map((alley, index) => ({
    ...alley,
    alleyId: `mock-${area.id}-${index + 1}`,
    name: `${area.name} 골목 ${index + 1}`,
    address: area.kind === "DISTRICT" ? area.name : area.districtName,
  }));
}

function buildAlleys(area: Area): AlleyRecommendation[] {
  const alleys =
    area.districtCode === "11440" ? MAPO_ALLEYS : buildGenericAlleys(area);
  return alleys.map((alley, index) => ({ ...alley, rank: index + 1 }));
}

export function saveMockRecommendation(answers: SurveyAnswers, area: Area) {
  const recommendation: Recommendation = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    conditions: answers,
    alleys: buildAlleys(area),
  };
  try {
    sessionStorage.setItem(
      STORAGE_PREFIX + recommendation.id,
      JSON.stringify(recommendation),
    );
  } catch {}
  return recommendation;
}

export function loadMockRecommendation(id: string): Recommendation | null {
  try {
    const saved = sessionStorage.getItem(STORAGE_PREFIX + id);
    return saved ? (JSON.parse(saved) as Recommendation) : null;
  } catch {
    return null;
  }
}

export function waitWithAbort(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}
