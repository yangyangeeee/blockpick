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

---

## 목록

| 메서드 | URL | 설명 |
|---|---|---|
| GET | `/api/health` | 서버 상태 확인 |
| GET | `/api/alleys/{code}` | 골목 상세 (기본 정보, 요일·시간대 유동인구, 업종 경쟁 점포 수) |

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
  "weeklyScore": null,
  "photoUrl": null,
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
| `weeklyScore` | number \| null | 주간 점수 0~100. 순위 단계 전까지 `null` |
| `photoUrl` | string \| null | 대표 사진. 없으면 `null` (프론트 기본 이미지) |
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
