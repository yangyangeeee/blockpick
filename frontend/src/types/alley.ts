import type { DAYS_OF_WEEK } from "../constants/alley";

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
  photoUrl: string | null;
  dailyFootTraffic: DailyFootTraffic[];
  footTrafficPeriod: string;
  peakHours: HourRange;
  competitorCount: number;
  analysisRadiusMeters: number;
  keywords: string[];
}
