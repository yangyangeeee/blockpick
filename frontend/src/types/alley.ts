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

export interface SafetyGrade {
  field: string;
  grade: string | null;
  date: string | null;
}

export interface SafetyDiagnosis {
  date: string;
  status: string | null;
  findings: string[];
}

export interface SafetyFacility {
  name: string;
  type: string;
  distanceM: number;
  kalisFacilityNo: string;
  moisFacilityCode: string;
  grades: SafetyGrade[];
  diagnosis: SafetyDiagnosis | null;
  error: boolean;
}

export interface UnavailableSafetyInfo {
  label: string;
  reason: string;
}

export interface AlleySafety {
  radiusM: number;
  baseDate: string;
  facilities: SafetyFacility[];
  unavailable: UnavailableSafetyInfo[];
}
