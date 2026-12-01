import type { Area, RecommendedArea, SearchableArea } from "../types/area";

// 백엔드 지역 API가 생기면 교체
const SEOUL_DISTRICTS: [code: string, name: string, alleyCount: number][] = [
  ["11110", "종로구", 28],
  ["11140", "중구", 24],
  ["11170", "용산구", 22],
  ["11200", "성동구", 26],
  ["11215", "광진구", 25],
  ["11230", "동대문구", 21],
  ["11260", "중랑구", 15],
  ["11290", "성북구", 19],
  ["11305", "강북구", 12],
  ["11320", "도봉구", 10],
  ["11350", "노원구", 16],
  ["11380", "은평구", 14],
  ["11410", "서대문구", 20],
  ["11440", "마포구", 32],
  ["11470", "양천구", 13],
  ["11500", "강서구", 17],
  ["11530", "구로구", 15],
  ["11545", "금천구", 11],
  ["11560", "영등포구", 23],
  ["11590", "동작구", 16],
  ["11620", "관악구", 22],
  ["11650", "서초구", 21],
  ["11680", "강남구", 30],
  ["11710", "송파구", 24],
  ["11740", "강동구", 14],
];

const DISTRICT_AREAS: SearchableArea[] = SEOUL_DISTRICTS.map(
  ([code, name, alleyCount]) => ({
    id: code,
    kind: "DISTRICT",
    name,
    districtCode: code,
    districtName: name,
    alleyCount,
    keywords: [name.replace(/구$/, "")],
  }),
);

function local(
  id: string,
  name: string,
  districtCode: string,
  alleyCount: number,
  keywords: string[] = [],
): SearchableArea {
  const district = DISTRICT_AREAS.find((d) => d.districtCode === districtCode);
  return {
    id,
    kind: "LOCAL",
    name,
    districtCode,
    districtName: district?.name ?? "",
    alleyCount,
    keywords,
  };
}

const LOCAL_AREAS: SearchableArea[] = [
  local("11440-yeonnam", "연남동", "11440", 12),
  local("11440-yeonnam-ro", "연남로", "11440", 4),
  local("11440-gyeongui-yeonnam", "경의선숲길 연남 구간", "11440", 6),
  local("11440-dongjin", "연남 동진시장 일대", "11440", 3),
  local("11440-seogyo", "서교동", "11440", 10, ["홍대", "홍익대"]),
  local("11440-mangwon", "망원동", "11440", 9, ["망원시장"]),
  local("11440-hapjeong", "합정동", "11440", 7),
  local("11440-sangsu", "상수동", "11440", 5),
  local("11200-seongsu-1", "성수동1가", "11200", 8, ["서울숲", "뚝섬"]),
  local("11200-seongsu-2", "성수동2가", "11200", 11, ["성수역"]),
  local("11200-wangsimni", "왕십리역 일대", "11200", 6),
  local("11410-sinchon", "신촌동", "11410", 8, ["연세대"]),
  local("11410-ewha", "이화여대 일대", "11410", 5, ["이대"]),
  local("11215-hwayang", "화양동", "11215", 9, ["건대"]),
  local("11215-konkuk", "건대입구역 일대", "11215", 7, ["건대"]),
  local("11215-jayang", "자양동", "11215", 5),
  local("11110-hyehwa", "혜화동", "11110", 7, ["대학로"]),
  local("11110-ikseon", "익선동", "11110", 6),
  local("11110-samcheong", "삼청동", "11110", 4),
  local("11620-seouldae", "서울대입구역 일대", "11620", 6, [
    "샤로수길",
    "서울대",
  ]),
  local("11230-hoegi", "회기동", "11230", 5, ["경희대"]),
  local("11290-anam", "안암동", "11290", 5, ["고려대"]),
];

export const SEARCHABLE_AREAS: SearchableArea[] = [
  ...DISTRICT_AREAS,
  ...LOCAL_AREAS,
];

function findDistrict(code: string): Area {
  const district = DISTRICT_AREAS.find((d) => d.districtCode === code);
  if (!district) throw new Error(`Unknown district code: ${code}`);
  return district;
}

export const RECOMMENDED_AREAS: RecommendedArea[] = [
  { area: findDistrict("11440"), highlights: "홍대 · 연남 · 망원" },
  { area: findDistrict("11200"), highlights: "성수 · 왕십리" },
  { area: findDistrict("11410"), highlights: "신촌 · 이대" },
  { area: findDistrict("11215"), highlights: "건대입구 · 화양" },
  { area: findDistrict("11110"), highlights: "혜화 · 익선" },
];

export const AREA_SEARCH_PLACEHOLDER = "자치구나 동네 이름으로 검색";

export const POPULAR_KEYWORDS = [
  "홍대",
  "성수",
  "신촌",
  "건대입구",
  "혜화",
  "망원",
];

export const FALLBACK_KEYWORD_COUNT = 4;

export const MAX_RECENT_AREAS = 5;
