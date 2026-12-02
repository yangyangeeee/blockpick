import type { SurveyAnswers } from "./survey";

export interface AlleyMetrics {
  weekendFootTraffic: number;
  competitorCount: number;
  monthlyRent: number | null;
  rentBasis?: "REGION" | "SEOUL_AVERAGE" | null;
}

export interface AlleyRecommendation {
  alleyId: string;
  rank: number;
  name: string;
  address: string;
  score: number;
  summary: string;
  reason: string | null;
  caution?: string | null;
  highlights: string[];
  metrics: AlleyMetrics;
  photoUrl: string | null;
  photoCredit?: string | null;
}

export interface ConditionSuggestion {
  label: string;
  count: number;
}

export interface Recommendation {
  id: string;
  createdAt: string;
  basePeriod?: string;
  conditions: SurveyAnswers;
  alleys: AlleyRecommendation[];
  suggestions?: ConditionSuggestion[];
}

export interface CreateRecommendationResponse {
  id: string;
}
