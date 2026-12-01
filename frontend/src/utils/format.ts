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
