const TEN_THOUSAND = 10_000;

function toShortDecimal(value: number): string {
  return String(Math.round(value * 10) / 10);
}

export function formatCount(value: number): string {
  if (value < TEN_THOUSAND) return value.toLocaleString("ko-KR");
  return `${toShortDecimal(value / TEN_THOUSAND)}만`;
}

export function formatManWon(value: number): string {
  if (value < TEN_THOUSAND) return `${value.toLocaleString("ko-KR")}만`;
  return `${toShortDecimal(value / TEN_THOUSAND)}억`;
}

export function formatRank(rank: number): string {
  return String(rank).padStart(2, "0");
}

export interface CountParts {
  value: string;
  unit: string;
}

export function formatPeopleParts(count: number): CountParts {
  if (count < TEN_THOUSAND) {
    return { value: count.toLocaleString("ko-KR"), unit: "명" };
  }
  return { value: toShortDecimal(count / TEN_THOUSAND), unit: "만 명" };
}

export function formatKoreanDate(isoDate: string): string {
  const date = new Date(isoDate);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function formatDotDate(isoDate: string): string {
  const date = new Date(isoDate);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}.${day}`;
}

export function formatIsoAsDots(isoDate: string): string {
  return isoDate.replaceAll("-", ".");
}

export function formatYearMonthDots(isoDate: string): string {
  return formatIsoAsDots(isoDate.slice(0, "YYYY-MM".length));
}

export function formatMonthLabel(isoDate: string, now = new Date()): string {
  const date = new Date(isoDate);
  const month = `${date.getMonth() + 1}월`;
  return date.getFullYear() === now.getFullYear()
    ? month
    : `${date.getFullYear()}년 ${month}`;
}
