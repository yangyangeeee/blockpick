export const SAVED_NOTICE = "저장했어요";
export const UNSAVED_NOTICE = "저장을 취소했어요";

export const SAVED_SORT_OPTIONS = [
  { value: "recent", label: "최근 저장순" },
  { value: "score", label: "점수 높은 순" },
] as const;

export type SavedSort = (typeof SAVED_SORT_OPTIONS)[number]["value"];
