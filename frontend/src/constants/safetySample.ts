import type { AlleySafety } from "../types/alley";

export const SAFETY_SAMPLE: AlleySafety = {
  radiusM: 500,
  sourceSummary: "국토안전관리원·행정안전부 공개 데이터",
  baseDate: "2026-12-03",
  facilities: [
    {
      name: "망원시장",
      facilityType: "전통시장 · 국토안전관리원 관리 시설",
      distanceM: 270,
      grades: [
        { category: "전기", grade: "B", inspectedAt: "2025-12" },
        { category: "소방", grade: "B", inspectedAt: "2025-11" },
        { category: "가스", grade: "B", inspectedAt: "2025-11" },
        { category: "건축", grade: null, inspectedAt: null },
      ],
      finding: {
        title: "2025 안전대진단 · 지적 3건",
        inspectedAt: "2025-05-13",
        items: ["철골보 처짐", "철골부재(기둥 등) 부식", "지붕 물받이 물고임"],
        actionStatus: "차년도 이후 조치예정",
      },
    },
  ],
  unavailable: [
    { label: "노후 공공시설물(30년 이상)", reason: "시군구까지만 공개" },
    { label: "지반침하 이력", reason: "지자체 단위 통계만" },
    { label: "시장 건물 구조 점검", reason: "기관 간 시설번호 미연결" },
  ],
  sourceDetail:
    "행정안전부 국가안전정보 통합공개(시설 key MK0000000096) · 국토안전관리원 시설물대장(TM2015-0000199)",
};
