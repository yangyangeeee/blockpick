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
| 404 Not Found | 요청한 리소스가 없음 |

---

## 목록

| 메서드 | URL | 설명 |
|---|---|---|
| GET | `/api/health` | 서버 상태 확인 |
| GET | `/api/alleys/{code}` | 골목 기본 정보 + 최신 분기 유동인구 요약 |

---

## GET /api/health

서버가 떠 있는지 확인한다.

### 응답 200

```json
{ "status": "UP" }
```

---

## GET /api/alleys/{code}

골목 기본 정보와 가장 최근 분기의 유동인구 요약을 조회한다.

### 요청

| 위치 | 이름 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `code` | string | O | 골목(상권) 코드 7자리 (예: `3110562`) |

### 응답 200

```json
{
  "code": "3110562",
  "name": "연트럴파크(연남동주민센터)",
  "displayName": "연남동 · 연트럴파크(연남동주민센터)",
  "guName": "마포구",
  "dongName": "연남동",
  "lat": 37.563765,
  "lng": 126.923339,
  "latestPopulation": {
    "quarter": "20262",
    "total": 1137324,
    "weekday": 782863,
    "weekend": 354460,
    "peakTimeSlot": "17_21"
  }
}
```

| 필드 | 타입 | 설명 |
|---|---|---|
| `code` | string | 골목 코드 |
| `name` | string | 골목 이름 (원본) |
| `displayName` | string | 화면 표시용 이름 (`동 · 골목 이름`) |
| `guName` | string | 자치구 이름 |
| `dongName` | string | 행정동 이름 |
| `lat`, `lng` | number | 위도·경도 (소수점 6자리) |
| `latestPopulation` | object \| null | 최신 분기 유동인구. 데이터가 없는 골목은 `null` |
| `latestPopulation.quarter` | string | 기준 분기 (해당 골목의 가장 최근 분기) |
| `latestPopulation.total` | number | 분기 총 유동인구 |
| `latestPopulation.weekday` | number | 월~금 합계 |
| `latestPopulation.weekend` | number | 토+일 합계 |
| `latestPopulation.peakTimeSlot` | string | 시간당 평균이 가장 큰 시간대. 동률이면 이른 시간대 |

`peakTimeSlot` 값: `00_06` `06_11` `11_14` `14_17` `17_21` `21_24`
(구간 길이가 6·5·3·3·4·3시간으로 달라서 합계가 아니라 시간당 평균으로 비교)

### 에러

| 상태 코드 | 조건 | 응답 |
|---|---|---|
| 404 | 없는 `code` | `{ "message": "골목을 찾을 수 없어요" }` |
