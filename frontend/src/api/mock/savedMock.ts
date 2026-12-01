const MOCK_SCORE_CHANGES: Record<string, number> = {
  "mock-hongdae-walk": 3,
  "mock-mangwon-poeun": -2,
  "mock-seongsu-yeonmujang": 1,
  "mock-euljiro-3ga": -1,
};

export function loadMockScoreChanges(
  alleyIds: string[],
): Record<string, number> {
  return Object.fromEntries(
    alleyIds.map((id) => [id, MOCK_SCORE_CHANGES[id] ?? 0]),
  );
}
