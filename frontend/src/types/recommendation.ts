import type { SurveyAnswers } from "./survey";

export interface AlleyMetrics {
  weekendFootTraffic: number;
  competitorCount: number;
  monthlyRent: number;
}

export interface AlleyRecommendation {
  alleyId: string;
  rank: number;
  name: string;
  address: string;
  score: number;
  summary: string;
  reason: string;
  metrics: AlleyMetrics;
  photoUrl: string | null;
}

export interface Recommendation {
  id: string;
  createdAt: string;
  conditions: SurveyAnswers;
  alleys: AlleyRecommendation[];
}

export interface CreateRecommendationResponse {
  id: string;
}
