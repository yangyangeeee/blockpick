import { loadMockScoreChanges } from "./mock/savedMock";

export async function getSavedScoreChanges(
  alleyIds: string[],
): Promise<Record<string, number>> {
  return loadMockScoreChanges(alleyIds);
}
