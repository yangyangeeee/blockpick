import type { DAYS_OF_WEEK } from "../constants/alley";
import type { RankChange } from "./search";

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export interface DailyFootTraffic {
  day: DayOfWeek;
  count: number;
}

export interface HourRange {
  start: number;
  end: number;
}

export type SafetyCategory = "전기" | "소방" | "가스" | "건축";

export interface SafetyGrade {
  category: SafetyCategory;
  grade: string | null;
  inspectedAt: string | null;
}

export interface SafetyFinding {
  title: string;
  inspectedAt: string;
  items: string[];
  actionStatus: string;
}

export interface SafetyFacility {
  name: string;
  facilityType: string;
  distanceM: number;
  grades: SafetyGrade[];
  finding: SafetyFinding | null;
}

export interface UnavailableSafetyInfo {
  label: string;
  reason: string;
}

export interface AlleySafety {
  radiusM: number;
  sourceSummary: string;
  baseDate: string;
  facilities: SafetyFacility[];
  unavailable: UnavailableSafetyInfo[];
  sourceDetail: string;
}

export interface AlleyDetail {
  alleyId: string;
  name: string;
  address: string;
  districtNameEn: string;
  description: string | null;
  weeklyScore: number | null;
  photoUrl: string | null;
  photoCredit?: string | null;
  dailyFootTraffic: DailyFootTraffic[];
  footTrafficPeriod: string | null;
  peakHours: HourRange | null;
  competitorCount: number | null;
  areaM2: number | null;
  lat?: number;
  lng?: number;
  keywords: string[] | null;
  safety?: AlleySafety | null;
}

export interface WeeklyAlley {
  alleyId: string;
  rank: number;
  name: string;
  address: string;
  score: number;
  summary: string;
  photoUrl: string | null;
  photoCredit?: string | null;
}

export interface WeeklyAlleys {
  basePeriod: string;
  alleys: WeeklyAlley[];
}

export type ScoreBasis = "conditions" | "weekly";

export interface SavedAlley {
  alleyId: string;
  name: string;
  address?: string;
  score: number | null;
  scoreBasis?: ScoreBasis;
  photoUrl: string | null;
  savedAt: string;
  scoreChange?: number;
}

export interface RankedAlley {
  alleyId: string;
  rank: number;
  name: string;
  districtName: string;
  score: number;
  rankChange: RankChange;
  photoUrl: string | null;
}

export interface WeeklyRanking {
  basePeriod: string;
  regionName: string;
  totalCount: number;
  alleys: RankedAlley[];
}
