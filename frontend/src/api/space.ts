import type {
  InquiryDraft,
  RealEstateAgent,
  SpaceOverview,
} from "../types/space";
import type { Budget, Category } from "../types/survey";
import { assertOnline, getJson, postJson } from "./client";

function alleyPath(alleyId: string): string {
  return `/alleys/${encodeURIComponent(alleyId)}`;
}

export async function getSpaceOverview(
  alleyId: string,
  budget: Budget | null,
  category: Category | null,
): Promise<SpaceOverview> {
  assertOnline();
  const params = new URLSearchParams();
  if (budget) params.set("budget", budget);
  if (category) params.set("category", category);
  const query = params.size > 0 ? `?${params}` : "";
  return getJson<SpaceOverview>(`${alleyPath(alleyId)}/space${query}`);
}

export async function getNearbyAgents(
  alleyId: string,
): Promise<RealEstateAgent[]> {
  assertOnline();
  return getJson<RealEstateAgent[]>(`${alleyPath(alleyId)}/agents`);
}

export async function createInquiryDraft(
  alleyId: string,
  category: Category,
  budget: Budget | null,
  attempt: number,
): Promise<InquiryDraft> {
  assertOnline();
  return postJson<InquiryDraft>(`${alleyPath(alleyId)}/inquiry-draft`, {
    category,
    budget,
    attempt,
  });
}
