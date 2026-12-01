import { WEEKEND_DAYS } from "../constants/alley";
import type { DailyFootTraffic, DayOfWeek } from "../types/alley";

export function isWeekend(day: DayOfWeek): boolean {
  return (WEEKEND_DAYS as readonly DayOfWeek[]).includes(day);
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
}

export function getWeekendAverage(daily: DailyFootTraffic[]): number {
  return average(daily.filter((d) => isWeekend(d.day)).map((d) => d.count));
}

export function getWeekdayAverage(daily: DailyFootTraffic[]): number {
  return average(daily.filter((d) => !isWeekend(d.day)).map((d) => d.count));
}
