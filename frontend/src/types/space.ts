export interface RentStats {
  regionName: string;
  quarter: string;
  vacancyRate: number;
  vacancyRateChange: number;
  rentPerSqm: number;
  rentChangeRate: number;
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
