export interface RentStats {
  regionName: string;
  // REGION: 골목이 속한 R-ONE 상권, SEOUL_AVERAGE: 매핑이 없어 서울 전체
  basis?: "REGION" | "SEOUL_AVERAGE";
  quarter: string;
  vacancyRate: number | null;
  vacancyRateChange: number | null;
  rentPerSqm: number | null;
  rentChangeRate: number | null;
  recentClosures: number;
  closurePeriodMonths: number;
}

export interface BudgetEstimate {
  monthlyBudget: number;
  areaSqm: number;
  pyeong: number;
}

export interface SpaceOverview {
  alleyId: string;
  alleyName: string;
  districtNameEn: string;
  radiusMeters: number;
  rentStats: RentStats;
  budgetEstimate: BudgetEstimate | null;
}

export interface RealEstateAgent {
  id: string;
  name: string;
  distanceMeters: number;
  roadName: string;
  phone: string | null;
  placeUrl: string;
}

export interface InquiryDraft {
  message: string;
  source: "ai" | "template";
}
