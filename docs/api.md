# BlockPick API 명세

## 공통

- Base URL: `http://localhost:8080` (프론트 개발 서버는 `/api` 요청을 이 주소로 프록시)
- 요청·응답 형식: `application/json; charset=UTF-8`
- CORS 허용 출처: `http://localhost:5173` (`application.yml`의 `blockpick.cors.allowed-origins`)
- 분기 표기: `YYYYQ` 5자리 문자열 (예: `20262` = 2026년 2분기)
- Swagger UI: 서버 실행 후 `http://localhost:8080/swagger-ui.html` (OpenAPI JSON은 `/v3/api-docs`)
  - 요청·응답 형태는 Swagger가 코드에서 자동 생성하고, 이 문서는 규칙과 설계 의도를 함께 기록

### 에러 응답

모든 에러는 같은 형식으로 응답한다.

```json
{ "message": "사용자에게 보여 줄 수 있는 문장" }
```

| 상태 코드 | 의미 |
|---|---|
| 400 Bad Request | 파라미터 형식이 올바르지 않음 (예: 없는 enum 값) |
| 404 Not Found | 요청한 리소스가 없음 |
| 503 Service Unavailable | 지금 처리할 수 없음 (AI 설명 생성 실패, 순위 계산 전 등) |

---

## 목록

| 메서드 | URL | 설명 |
|---|---|---|
| GET | `/api/health` | 서버 상태 확인 |
| GET | `/api/alleys/{code}` | 골목 상세 (기본 정보, 요일·시간대 유동인구, 업종 경쟁 점포 수, 순위 점수) |
| GET | `/api/alleys/trending` | 홈 "뜨는 골목" 상위 5곳 |
| GET | `/api/alleys/ranking` | 업종·자치구별 골목 순위 (상위 50곳, 순위 변동) |
| GET | `/api/alleys/popular` | 유동인구 많은 골목 상위 5곳 |
| GET | `/api/alleys/search` | 골목 이름·행정동·자치구 검색 |
| POST | `/api/recommendations` | 조건으로 추천 생성 (상위 3곳 저장 + AI 설명 생성) |
| GET | `/api/recommendations/{id}` | 추천 결과 조회 |
| POST | `/api/recommendations/{id}/reasons` | 비어 있는 AI 설명 다시 만들기 |

---

## GET /api/health

서버가 떠 있는지 확인한다.

### 응답 200

```json
{ "status": "UP" }
```

---

## GET /api/alleys/{code}

골목 상세 화면에 필요한 값을 조회한다. 응답 필드 이름은 프론트 `AlleyDetail` 타입과 같다.

### 요청

| 위치 | 이름 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `code` | string | O | 골목(상권) 코드 7자리 (예: `3110562`) |
| query | `category` | string | X | 경쟁 점포 수를 셀 업종. `CAFE` `FOOD` `FASHION` `BEAUTY` `CRAFT` `ETC` |

### 응답 200

`GET /api/alleys/3110562?category=CAFE`

```json
{
  "alleyId": "3110562",
  "name": "연남동 · 연트럴파크(연남동주민센터)",
  "address": "마포구 연남동",
  "districtNameEn": "Mapo-gu",
  "description": null,
  "weeklyScore": 75,
  "photoUrl": "https://tong.visitkorea.or.kr/cms/resource/11/2796311_image2_1.jpg",
  "photoCredit": "한국관광공사 · 얼스어스",
  "keywords": null,
  "lat": 37.563765,
  "lng": 126.923339,
  "areaM2": 96104,
  "footTrafficPeriod": "2026 Q2",
  "dailyFootTraffic": [
    { "day": "MON", "count": 12013 },
    { "day": "TUE", "count": 11983 },
    { "day": "WED", "count": 11968 },
    { "day": "THU", "count": 11810 },
    { "day": "FRI", "count": 12447 },
    { "day": "SAT", "count": 13796 },
    { "day": "SUN", "count": 13470 }
  ],
  "peakHours": { "start": 17, "end": 21 },
  "competitorCount": 85
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `alleyId` | string | 골목 코드 |
| `name` | string | 화면 표시용 이름 (`행정동 · 상권명`) |
| `address` | string | `자치구 행정동` |
| `districtNameEn` | string | 자치구 영문 이름. 모르는 코드면 `Seoul` |
| `description` | string \| null | 골목 소개. LLM 단계 전까지 `null` |
| `weeklyScore` | number \| null | 최신 분기 순위 점수 0~100 (`category` 기준, 없으면 전 업종). 순위 계산 전이면 `null`. 이름은 화면 호환을 위해 유지 |
| `photoUrl` | string \| null | 대표 사진 원본. 없으면 `null` (프론트 기본 이미지). 아래 "골목 사진" |
| `photoCredit` | string \| null | 사진 출처 표기 `한국관광공사 · 장소명`. 사진이 없으면 `null` |
| `keywords` | string[] \| null | 동네 키워드. LLM 단계 전까지 `null` |
| `lat`, `lng` | number | 위도·경도 (WGS84, 소수점 6자리) |
| `areaM2` | number | 골목 상권 면적(㎡) |
| `footTrafficPeriod` | string \| null | 유동인구 기준 분기 (`2026 Q2`). 데이터가 없으면 `null` |
| `dailyFootTraffic` | array | 요일별 **하루 평균** 유동인구, 월~일 7개. 데이터가 없으면 `[]` |
| `peakHours` | object \| null | 시간당 평균 유동인구가 가장 많은 시간대 `{ start, end }`. 데이터가 없으면 `null` |
| `competitorCount` | number \| null | 같은 업종 점포 수. `category`가 없거나 `ETC`면 `null` |

**계산 규칙** (모두 해당 골목의 가장 최근 분기 기준)

- `dailyFootTraffic`: 원본 요일 값은 분기 합계라서, 그 분기 안에 그 요일이 몇 번 있는지로 나눈다 (예: 2026년 1분기 수요일 12번, 목요일 13번).
- `peakHours`: 시간대 6구간(`0–6` `6–11` `11–14` `14–17` `17–21` `21–24`)의 길이가 달라서 합계가 아니라 시간당 평균으로 비교한다. 동률이면 이른 시간대를 고른다.
- `competitorCount`: 화면 업종 하나를 서울시 서비스 업종 여러 개로 대응시킨 뒤(`BusinessCategory`), 그 코드들의 점포 수를 더한다.

| category | 서비스 업종 |
|---|---|
| `CAFE` | 커피-음료, 제과점 |
| `FOOD` | 한식·중식·일식·양식, 패스트푸드, 치킨, 분식, 호프-간이주점 |
| `FASHION` | 일반의류, 한복점, 유아의류, 신발, 가방, 시계및귀금속 |
| `BEAUTY` | 미용실, 네일숍, 피부관리실, 화장품 |
| `CRAFT` | 문구, 완구, 섬유제품, 화초, 예술품 (데이터에 공방 업종이 없어 소품 판매로 대체) |
| `ETC` | 없음 |

### 에러

| 상태 코드 | 조건 | 응답 |
|---|---|---|
| 400 | `category`가 위 6개 값이 아님 | `{ "message": "요청 값이 올바르지 않아요" }` |
| 404 | 없는 `code` | `{ "message": "골목을 찾을 수 없어요" }` |

---

## GET /api/alleys/trending

홈 화면 "뜨는 골목". 전 업종 기준 서울 상위 5곳.

### 응답 200

```json
{
  "basePeriod": "2026 Q2",
  "alleys": [
    {
      "alleyId": "3110578",
      "rank": 1,
      "name": "염리동 · 대흥역 2번",
      "address": "마포구 염리동",
      "score": 92,
      "summary": "유동인구가 서울 상위 2%예요",
      "photoUrl": null
    }
  ]
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `basePeriod` | string | 순위를 계산한 데이터 분기 |
| `alleys[].rank` | number | 서울 전체 순위 |
| `alleys[].score` | number | 순위 점수 0~100 (아래 "순위 계산 규칙") |
| `alleys[].summary` | string | 가장 강한 지표 한 줄 (추천 결과의 `summary`와 같은 규칙) |
| `alleys[].photoUrl` | string \| null | 대표 사진 원본 (홈 큰 카드용) |
| `alleys[].photoCredit` | string \| null | 사진 출처 표기 |

### 에러

| 상태 코드 | 조건 | 응답 |
|---|---|---|
| 503 | 순위를 아직 계산하지 않음 (서버 첫 시작 직후) | `{ "message": "골목 순위를 준비하고 있어요. 잠시 후 다시 시도해 주세요" }` |

---

## GET /api/alleys/ranking

순위 화면. 업종·자치구별 상위 50곳과 직전 분기 대비 순위 변동.

### 요청

| 위치 | 이름 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| query | `category` | string | X | 업종 6개 값. 없으면 전 업종 기준 (`ETC`와 같은 순위) |
| query | `district` | string | X | 자치구 코드 5자리 (예: `11440`). 없으면 서울 전체 |

### 응답 200

```json
{
  "basePeriod": "2026 Q2",
  "regionName": "마포구",
  "totalCount": 51,
  "alleys": [
    {
      "alleyId": "3110548",
      "rank": 1,
      "name": "아현동 · 마포구청역 4번",
      "districtName": "마포구",
      "score": 79,
      "rankChange": 3,
      "photoUrl": null
    }
  ]
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `regionName` | string | 자치구 이름. `district`가 없으면 `서울` |
| `totalCount` | number | 지역 안 전체 골목 수 (`alleys`는 최대 50곳) |
| `alleys[].rank` | number | 고른 지역 안에서의 순위 |
| `alleys[].photoUrl` | string \| null | 목록용 작은 사진 |
| `alleys[].rankChange` | number \| `"NEW"` | 직전 분기 같은 지역·업종 순위 − 현재 순위. 오르면 양수, 내리면 음수, 직전 분기에 없던 골목은 `"NEW"` |

### 에러

| 상태 코드 | 조건 | 응답 |
|---|---|---|
| 400 | `category`가 6개 값이 아님 | `{ "message": "요청 값이 올바르지 않아요" }` |
| 404 | 골목이 없는 `district` | `{ "message": "자치구를 찾을 수 없어요" }` |
| 503 | 순위 계산 전 | `trending`과 같음 |

---

## GET /api/alleys/popular

검색 시작 화면. 하루 평균 유동인구 상위 5곳과 직전 분기 대비 순위 변동. 검색 기록을 쌓기 전까지는 "많이 찾는" 대신 유동인구 순위를 쓴다.

### 응답 200

```json
{
  "basePeriod": "2026 Q2",
  "alleys": [
    { "rank": 1, "alleyId": "3110656", "name": "화곡1동 · 까치산역 3번", "districtName": "강서구", "change": 0 }
  ]
}
```

`change`는 `ranking`의 `rankChange`와 같은 규칙. 에러는 503(순위 계산 전)만 있음.

---

## GET /api/alleys/search

골목 이름·행정동·자치구로 검색. 지역(자치구·행정동) 검색은 프론트가 자체 목록으로 처리하고, 이 API는 골목만 돌려준다.

### 요청

| 위치 | 이름 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| query | `q` | string | X | 검색어. 공백은 무시 (`연 남` = `연남`). 비어 있으면 빈 배열 |
| query | `category` | string | X | 점수·태그를 계산할 업종. 없으면 전 업종 |
| query | `sort` | string | X | `FIT`(기본, 순위 점수순) `FOOT_TRAFFIC`(유동인구 많은 순) `RENT`(예상 임대료 낮은 순, 값 없으면 뒤로) `COMPETITION`(같은 업종 점포 적은 순) |

### 응답 200

```json
{
  "basePeriod": "2026 Q2",
  "alleys": [
    {
      "alleyId": "3110551",
      "name": "연남동 · 마포FM",
      "address": "마포구 연남동",
      "score": 63,
      "tags": ["폐업률이 낮은 편 (서울 상위 3%)", "20·30대·개인 매장 비중 서울 상위 12%"],
      "photoUrl": null
    }
  ]
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `alleys` | array | 최대 20곳. 같은 정렬 값이면 순위 점수순 |
| `alleys[].tags` | string[] | 강한 지표 근거 최대 2개 (추천 결과의 `highlights`와 같은 규칙). 없으면 `[]` |
| `alleys[].photoUrl` | string \| null | 목록용 작은 사진 |

### 에러

| 상태 코드 | 조건 | 응답 |
|---|---|---|
| 400 | `category`·`sort`가 허용 값이 아님 | `{ "message": "요청 값이 올바르지 않아요" }` |
| 503 | 순위 계산 전 | `trending`과 같음 |

### 골목 사진

- 출처: 한국관광공사 TourAPI 위치기반 관광정보(`locationBasedList2`). 키는 `.env`의 `TOUR_API_KEY`, 설정은 `application.yml`의 `tour.*`
- 골목 중심 좌표에서 반경 500m 안의 사진 있는 장소(최대 200곳)를 받아 **골목 풍경이 보이는 사진**만 고른다 (`PhotoPicker`)
  1. 이름이 길·거리·골목·시장·로데오·상점가·아케이드로 끝나는 장소만 (예: 망리단길, 광장시장). 가게·체인점·역·공원·등산로 사진은 쓰지 않는다
  2. 300m 안을 먼저, 그 안에서는 가까운 순
  3. 해당하는 장소가 없으면 사진 없음(`null`) → 프론트 회색 기본 이미지. 상세 화면은 카카오 로드뷰로 실제 거리 모습을 따로 보여 준다
- 결과는 `alley_photo`에 저장해서 요청마다 TourAPI를 부르지 않는다. 사진이 없는 골목도 "없음"으로 저장해 다시 조회하지 않는다
- 계산 시점: 서버 시작 시 별도 스레드에서 비어 있는 골목만 조회, 이후 매일 05:00. 개발 계정 하루 한도(1,000건)에 걸리면 멈추고 다음 실행 때 이어서 받는다
- 사진 대부분이 공공누리 3유형(출처표시·변경금지)이라 **원본 그대로** 보여 준다. 프론트는 필터 없이 원본을 보여 주고, 큰 사진(홈 카드·추천 카드·상세)에는 `photoCredit` 캡션을 표시한다. 사진이 없으면 회색 기본 이미지

### 순위 계산 규칙

- 추천과 같은 점수 엔진(아래 "점수 계산 규칙")을 조건 없이 쓰고, **성장성에 +30**을 더해 "뜨는" 골목을 앞으로 올린다. 가중치: 유동인구 30, 경쟁도 25, 안정성 25, 성장성 50 (운영 형태는 `TEMPORARY`, 예산 감점 없음)
- 업종 6개 각각 서울 1,090곳 전체 순위를 매겨 `alley_trend`에 저장한다. 순위 변동을 보여 주려고 최신 분기와 직전 분기를 함께 계산한다
- 자치구 순위는 서울 순위를 그 구 골목만 남겨 다시 센 값
- 계산 시점: 서버 시작 시 최신 분기 순위가 없으면 계산, 이후 매월 1일 04:30(R-ONE 수집 04:00 뒤) 다시 계산 (`application.yml`의 `trend.*`). 실패해도 서버는 뜨고 로그만 남긴다

---

## POST /api/recommendations

설문 조건으로 골목 점수를 계산해 상위 3곳을 저장하고 추천 ID를 반환한다.
같은 조건·같은 데이터 분기·같은 점수 버전으로 이미 만든 추천이 있으면 다시 계산하지 않고 그 ID를 돌려준다 (`condition_hash` = SHA-256(점수 버전 + 정렬한 조건 JSON)).

저장한 뒤 같은 요청 안에서 AI 설명(추천 이유·주의할 점)을 만든다. 그래서 처음 보는 조건은 응답까지 약 10초 걸린다 (점수 계산 1~2초 + Claude 호출). 설명 생성에 실패해도 추천은 정상으로 저장되고 201을 응답하며, 설명은 `null`로 남는다 (아래 "AI 설명" 참고).
같은 조건이 동시에 들어오면(연속 클릭 등) 앞 요청이 저장을 끝낼 때까지 기다렸다가 같은 ID를 돌려준다.

### 요청 본문

프론트 `SurveyAnswers`와 같은 형태. 알 수 없는 필드(예: `area.keywords`)는 무시한다.

```json
{
  "category": "CAFE",
  "budget": "FROM_10M_TO_30M",
  "area": {
    "id": "11440",
    "kind": "DISTRICT",
    "name": "마포구",
    "districtCode": "11440",
    "districtName": "마포구",
    "alleyCount": 32
  },
  "operationType": "PERMANENT",
  "priorities": ["FOOT_TRAFFIC", "COMPETITION"]
}
```

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `category` | string | O | `CAFE` `FOOD` `FASHION` `BEAUTY` `CRAFT` `ETC` |
| `budget` | string | O | `UNDER_10M` `FROM_10M_TO_30M` `FROM_30M_TO_50M` `OVER_50M` `UNDECIDED`. 예상 월세가 예산 기준을 넘으면 감점 (아래 규칙 4) |
| `area` | object | O | 지역. 지금은 `districtCode`(자치구 5자리)로만 후보를 거름 |
| `operationType` | string | O | `POPUP` `TEMPORARY` `PERMANENT` |
| `priorities` | string[] | O | 최대 2개. `FOOT_TRAFFIC` `RENT` `COMPETITION` `YOUTH` `ACCESSIBILITY` |

### 응답 201

```json
{ "id": "1" }
```

### 에러

| 상태 코드 | 조건 | 응답 |
|---|---|---|
| 400 | 필수 값이 없음, enum 값이 틀림, `priorities` 3개 이상, `districtCode` 형식 오류 | `{ "message": "요청 값이 올바르지 않아요" }` |

---

## GET /api/recommendations/{id}

저장된 추천 결과를 조회한다. 점수는 다시 계산하지 않고 저장된 근거(`score_detail`)로 응답을 만든다.

### 요청

| 위치 | 이름 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | string | O | 추천 ID (숫자) |

### 응답 200

```json
{
  "id": "1",
  "createdAt": "2026-12-02T15:15:04",
  "basePeriod": "2026 Q2",
  "conditions": { "category": "CAFE", "budget": "FROM_10M_TO_30M", "area": { "...": "..." }, "operationType": "PERMANENT", "priorities": ["FOOT_TRAFFIC", "COMPETITION"] },
  "alleys": [
    {
      "alleyId": "3110548",
      "rank": 1,
      "name": "성산1동 · 마포구청역 4번",
      "address": "마포구 성산1동",
      "score": 75,
      "summary": "문 닫는 가게가 적은 편이에요",
      "reason": "하루 유동인구 약 1.3만 명으로 서울 상위 22%이고, 경쟁이 적은 순으로도 서울 상위 35%예요. ...",
      "caution": "임대료 175만 원은 서울 평균으로 낸 추정값이라 실제 매물 시세를 꼭 확인해 보세요.",
      "highlights": [
        "폐업률이 낮은 편 (서울 상위 19%)",
        "유동인구 서울 상위 22%",
        "유동인구 1년 새 6% 증가"
      ],
      "metrics": { "weekendFootTraffic": 13892, "competitorCount": 10, "monthlyRent": 175 },
      "photoUrl": null
    }
  ]
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | string | 추천 ID |
| `createdAt` | string | 생성 시각 (ISO-8601, 서울 시간) |
| `basePeriod` | string | 점수를 계산한 데이터 분기 |
| `conditions` | object | 요청한 조건 (`priorities`는 정렬된 순서) |
| `alleys` | array | 점수 높은 순 최대 3곳. 고른 구에 골목이 3곳보다 적으면 그만큼만 |
| `alleys[].score` | number | 적합도 0~100 (정수 반올림. DB에는 소수 둘째 자리까지 저장) |
| `alleys[].summary` | string | 가장 강한 지표 한 줄. 강한 지표가 없으면 `지표가 고르게 서울 평균 수준이에요` |
| `alleys[].reason` | string \| null | AI 추천 이유 2문장. 생성에 실패하면 `null` (프론트는 데이터 요약 화면으로 표시) |
| `alleys[].caution` | string \| null | AI가 쓴 창업 전 확인할 점 1문장. 생성에 실패하면 `null` |
| `alleys[].highlights` | string[] | 백분위 70 이상 지표의 근거 문장, 높은 순 최대 3개. 성장률은 0% 초과 100% 이하일 때만 (그 이상은 상권 영역 변경 등 데이터 변동으로 보고 제외) |
| `alleys[].metrics.weekendFootTraffic` | number | 주말 하루 평균 유동인구 |
| `alleys[].metrics.competitorCount` | number | 같은 업종 점포 수 (`ETC`는 전체 점포 수) |
| `alleys[].photoUrl` | string \| null | 대표 사진 원본 |
| `alleys[].photoCredit` | string \| null | 사진 출처 표기 |
| `alleys[].metrics.monthlyRent` | number \| null | 예상 월 임대료(만 원) = R-ONE 소규모 상가 ㎡당 임대료 × 33㎡. 상권 값이 없으면 서울 평균. 시세 미수집이면 `null` |

### 에러

| 상태 코드 | 조건 | 응답 |
|---|---|---|
| 404 | 없는 `id` 또는 숫자가 아닌 `id` | `{ "message": "추천 결과를 찾을 수 없어요" }` |

---

## POST /api/recommendations/{id}/reasons

AI 설명이 비어 있는 추천(생성 실패, LLM 키 없음 등)의 설명을 다시 만들고 추천 결과를 돌려준다. 이미 설명이 있으면 다시 만들지 않고 그대로 돌려준다. 프론트 결과 화면의 "AI 설명 다시 불러오기" 버튼이 호출한다.

### 응답 200

`GET /api/recommendations/{id}`와 같은 형태.

### 에러

| 상태 코드 | 조건 | 응답 |
|---|---|---|
| 404 | 없는 `id` | `{ "message": "추천 결과를 찾을 수 없어요" }` |
| 503 | LLM 키가 없거나 생성에 실패함 | `{ "message": "AI 설명을 지금 만들 수 없어요. 잠시 후 다시 시도해 주세요" }` |

### AI 설명 생성

- 모델: Claude Opus 5.5 (`claude-opus-5-5`), `effort: low`, Anthropic 공식 Java SDK. 설정은 `application.yml`의 `llm.*`, 키는 `.env`의 `LLM_API_KEY`
- **LLM은 점수를 계산하지 않는다.** 서버가 `score_detail`과 조건을 한국어 사실 문장으로 바꿔 넘기고(`ReasonFactsWriter`), LLM은 그 문장에 있는 숫자·역 이름·금액만 인용해 설명을 쓴다. 시스템 프롬프트: `backend/src/main/resources/prompts/reason-system.md`
- 응답은 구조화된 출력(JSON 스키마)으로 받아 골목마다 `reason`·`caution`을 `recommendation_item.reason_text`·`caution_text`에 저장하고 `reason_source`를 `LLM`으로 바꾼다
- 모델이 요청을 거절하면 서버 측 fallback이 다른 모델로 다시 시도한다
- 시간 제한 45초, 재시도 1회. 실패해도 추천 생성은 성공으로 처리한다
- DB 트랜잭션은 "읽기 → LLM 호출(트랜잭션 없음) → 저장"으로 나눠서, 호출 동안 커넥션을 잡지 않는다

### 점수 계산 규칙

점수는 서버가 계산하고 LLM은 관여하지 않는다. 기준 분기는 유동인구 데이터의 최신 분기.

1. **지표 원값** (서울 전체 골목 1,090곳 각각)

   | 지표 | 계산 | 좋은 방향 | 기본 가중치 | 골랐을 때 (+30) |
   |---|---|---|---|---|
   | 유동인구 | 분기 총 유동인구 ÷ 분기 일수 (팝업은 주말 하루 평균) | 클수록 | 30 | 60 |
   | 경쟁도 | 같은 업종 점포 수 ÷ 하루 평균 유동인구(1만 명 단위) | 작을수록 | 25 | 55 |
   | 안정성 | 최근 4분기 같은 업종 폐업률, 표본 보정 (아래) | 작을수록 | 25 | 선택지 없음 |
   | 성장성 | 총 유동인구 ÷ 1년 전 같은 분기 총 유동인구 − 1 | 클수록 | 20 | 선택지 없음 |
   | 젊은 개성 | 0.8 × 20·30대 유동인구 비율 + 0.2 × 개인 매장 비율(1 − 프랜차이즈 ÷ 전체 점포, 전 업종) | 클수록 | 0 | 30 |
   | 임대료 | 골목이 속한 R-ONE 상권의 소규모 상가 ㎡당 월 임대료 (천원) | 작을수록 | 0 | 30 |
   | 접근성 | 가장 가까운 지하철역까지 직선거리(m) | 작을수록 | 0 | 30 |

   기본 가중치가 0인 지표(젊은 개성·임대료·접근성)는 중요 요소로 골랐을 때만 점수에 들어간다.

   **임대료 추정**: 골목의 행정동 → `rone_region_dong` → R-ONE 상권. 한 행정동이 여러 상권에 걸치면 매핑 신뢰도(상>중>하)가 가장 높은 상권들의 평균. 매핑이 없거나 그 상권에 소규모 상가 값이 없으면(양재말죽거리·동교/연남·잠실/송파·북촌) 서울 평균을 쓴다. 서울 평균으로 대신한 골목은 서로 같은 값이라 임대료 지표에서는 원값 없음(백분위 50)으로 둔다. R-ONE 상권이 여러 행정동을 묶은 단위라 같은 구 안에서는 값이 같은 골목이 많다. 개인 매장 비율은 골목 평균이 92%로 차이가 작아 보조로만 섞는다.

   **안정성 표본 보정**: (폐업 수 + 서울 평균 폐업률 × 20) ÷ (점포 수 + 20). 점포 수·폐업 수는 최근 4분기 합, 서울 평균 폐업률은 같은 업종 전체 골목 합으로 계산한다. 점포가 20개 미만인 골목은 63%가 폐업 0건이라 단순 비율로는 "우연히 0건"과 "실제로 안정적"을 구분할 수 없어서, 점포가 적을수록 서울 평균 쪽으로 당긴다.

   `ETC`는 대응 업종이 없어 전체 업종 점포로 경쟁도·안정성을 계산한다.

2. **백분위**: 지표마다 서울 전체에서 몇 등인지 0~100으로 바꾼다. 같은 값은 평균 순위. 원값을 계산할 수 없으면(점포 0곳이라 폐업률 없음, 1년 전 데이터 없음 등) 50으로 둔다.
3. **가중치 조정**
   - 고른 중요 요소는 기본 가중치에 +30 (`FOOT_TRAFFIC` → 유동인구, `RENT` → 임대료, `COMPETITION` → 경쟁도, `YOUTH` → 젊은 개성, `ACCESSIBILITY` → 접근성)
   - 운영 형태: `POPUP`은 안정성 ×0.5, `PERMANENT`는 안정성 ×1.5
4. **점수** = Σ(백분위 × 가중치) ÷ Σ가중치 − 예산 감점 (0 미만이면 0)
   - 예산 감점: 예상 월세 ÷ 예산별 기준 월세(`UNDER_10M` 80만, `FROM_10M_TO_30M` 150만, `FROM_30M_TO_50M` 250만, `OVER_50M` 400만 원)가 1.2배를 넘으면 넘은 만큼 0.1배당 5점, 최대 20점. `UNDECIDED`는 감점 없음
   - 서울 평균으로 추정한 골목은 신뢰도가 낮아 감점을 절반만 적용
   - 임대료가 상권 단위 추정이라 후보에서 빼지 않고 감점만 한다
5. **후보와 순위**: `area.districtCode`가 같은 골목만 후보. 점수 높은 순, 같으면 골목 코드 순으로 3곳.
6. **점수 버전**: 현재 `v4` (`RecommendationService.SCORING_VERSION`). 계산 방식을 바꾸면 버전을 올려서 예전 방식의 결과가 재사용되지 않게 한다.
