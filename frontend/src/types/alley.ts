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
  description: string;
  weeklyScore: number;
  photoUrl: string | null;
  dailyFootTraffic: DailyFootTraffic[];
  footTrafficPeriod: string;
  peakHours: HourRange;
  competitorCount: number;
  analysisRadiusMeters: number;
  keywords: string[];
}

export interface WeeklyAlley {
  alleyId: string;
  rank: number;
  name: string;
  address: string;
  score: number;
  summary: string;
  photoUrl: string | null;
}

export interface WeeklyAlleys {
  weekStartDate: string;
  alleys: WeeklyAlley[];
}

export type ScoreBasis = "conditions" | "weekly";

export interface SavedAlley {
  alleyId: string;
  name: string;
  address?: string;
  score: number;
  scoreBasis?: ScoreBasis;
  photoUrl: string | null;
  savedAt: string;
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
  weekStartDate: string;
  regionName: string;
  totalCount: number;
  alleys: RankedAlley[];
}
