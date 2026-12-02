# BlockPick ERD v1.6

> 기준 파일: `db/sql/01_schema.sql` · 기준일: 2026-12-02 · 원본: 서울시 상권분석서비스 6종 + 서울시 역사마스터 정보 + 한국부동산원 R-ONE
> 이 문서와 SQL이 다르면 SQL이 맞음. 스키마를 바꾸면 이 문서도 같이 고칠 것.

## 핵심 요약

- 테이블 18개. 중심은 `alley`(골목상권 1,090곳)이고, 분기 데이터와 추천·저장이 모두 골목 코드로 연결됨
- 공공데이터 11개(서울시 상권분석 6개 + 역사마스터 2개 + R-ONE 3개), 외부 API 수집 1개(TourAPI 사진), 서비스 데이터 5개
- 분기는 모두 `CHAR(5)`, 예: `20262` = 2026년 2분기
- R-ONE 상권은 행정동(`dong_code`)으로만 이어지는 **논리 관계**라 외래키가 없음
- 비율(폐업률·공실률 변화)은 저장하지 않고 원본 개수로 서버에서 계산함

## 테이블 상태

| 테이블 | 행 수 | 채우는 방법 | 상태 |
|---|---|---|---|
| alley | 1,090 | CSV (`data/preprocess.py`) | ✅ 적재 |
| alley_population | 23,961 | CSV, 2021년 1분기~2026년 2분기 | ✅ 적재 |
| alley_store_stat | 282,272 | CSV, 2025년 1분기~2026년 2분기 | ✅ 적재 |
| category | 100 | CSV | ✅ 적재 |
| alley_change | 23,980 | CSV | ✅ 적재 |
| alley_facility | 1,090 | CSV, 2026년 2분기 한 장 | ✅ 적재 |
| subway_station | 784 | CSV (역사마스터, 수도권 전체) | ✅ 적재 |
| alley_transit | 1,090 | 적재 단계에서 거리 계산 | ✅ 적재 |
| rone_region | 69 | CSV (서울 상권 68곳 + 서울 전체) | ✅ 적재 |
| rone_region_dong | 121 | CSV (수동 매핑) | ✅ 적재 |
| district_rent_stat | 69 | R-ONE API (서버 시작 시 비어 있으면 수집, 매월 1일 갱신) | ✅ 적재 |
| users · saved_alley · password_reset_token | 0 | 회원가입·저장·재설정 API | ✅ 6단계 |
| recommendation · recommendation_item | 추천할 때마다 | 추천 API (로그인하면 user_id 채움) | ✅ |
| alley_photo | 0 (거리 사진 규칙으로 다시 수집) | TourAPI 배치 (서버 시작 시 빈 골목만, 매일 05:00. 하루 1,000건 한도) | 🔄 수집 중 |
| alley_trend | 13,062 | 분기 배치로 순위 계산 (서버 시작 시 비어 있으면, 매월 1일 04:30) | ✅ 적재 |

## 다이어그램

GitHub에서는 아래 코드가 그림으로 보임. 이미지 파일: `docs/erd.png`

```mermaid
erDiagram
    alley {
        char code PK "상권 코드"
        varchar name "상권명(랜드마크형)"
        varchar display_name "화면 표시명: 행정동 · 상권명"
        char gu_code
        varchar gu_name
        char dong_code "행정동 코드"
        varchar dong_name
        int x_tm "원본 좌표 EPSG:5181"
        int y_tm
        decimal lat "WGS84"
        decimal lng
        int area_m2
        boolean has_rone_region "R-ONE 상권에 연결되는지"
    }
    alley_population {
        char alley_code PK, FK
        char quarter PK "예: 20262 = 2026년 2분기"
        int total
        int male
        int female
        int age_10_to_60_plus "연령대 6개"
        int time_00_06_to_21_24 "시간대 6개"
        int mon_to_sun "요일 7개"
    }
    alley_store_stat {
        char alley_code PK, FK
        char quarter PK
        varchar category_code PK, FK
        int store_count
        int franchise_count
        int open_count
        int close_count
    }
    category {
        varchar code PK "예: CS100010"
        varchar name "예: 커피-음료"
    }
    alley_change {
        char alley_code PK, FK
        char quarter PK
        char change_code "HH 정체 / HL 상권축소 / LH 상권확장 / "
        varchar change_name
        int avg_open_months "운영 중 점포 평균 영업 개월"
        int avg_closed_months "폐업 점포 평균 영업 개월"
    }
    alley_facility {
        char alley_code PK, FK
        char quarter "원본 기준 분기"
        int facility_total "집객시설 전체"
        int subway_station "영역 안 지하철역"
        int bus_stop "영역 안 버스정거장"
        int university
        int schools_etc "학교·병원·은행 등 13개"
    }
    subway_station {
        int id PK "역사_ID"
        varchar name
        varchar line
        decimal lat
        decimal lng
    }
    alley_transit {
        char alley_code PK, FK
        int nearest_station_id FK
        varchar nearest_station_name
        varchar nearest_station_lines "같은 역 호선 목록"
        int nearest_distance_m "직선거리"
        int stations_within_500m "환승역은 1개로"
    }
    rone_region {
        int code PK "R-ONE ITM_ID"
        varchar name
        varchar group_name "도심/강남/영등포신촌/기타"
    }
    rone_region_dong {
        int rone_region_code PK, FK
        char dong_code PK
        varchar dong_name
        char confidence "수동 매핑 신뢰도 상/중/하"
    }
    district_rent_stat {
        int rone_region_code PK, FK
        char quarter PK
        decimal vacancy_rate_1f "일반 상가 1층 공실률(%)"
        decimal vacancy_rate_small "소규모 상가 공실률(%)"
        decimal rent_per_m2 "소규모 상가 ㎡당 임대료"
        datetime fetched_at
    }
    users {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar nickname
        varchar preferred_category_code "관심 업종 CAFE·FOOD 등"
        varchar startup_stage "IDEA·PREPARING·OPERATING"
        boolean marketing_agreed
        boolean location_agreed
        datetime terms_agreed_at "필수 약관 동의 시각"
        datetime created_at
        datetime updated_at
    }
    saved_alley {
        bigint user_id PK, FK
        char alley_code PK, FK
        tinyint score "저장할 때 보던 점수"
        varchar score_basis "CONDITIONS·TREND"
        datetime created_at
    }
    password_reset_token {
        char token_hash PK "링크 토큰의 SHA-256"
        bigint user_id FK
        datetime expires_at "발급 후 30분"
        datetime used_at "한 번만 사용"
        datetime created_at
    }
    recommendation {
        bigint id PK
        bigint user_id FK "비로그인 추천은 NULL"
        char claim_token UK "비로그인 추천을 로그인 후 내 기록으로 가져올 때 "
        json conditions "업종·예산·지역·운영 형태·중요 요소"
        char condition_hash "정렬한 조건 JSON의 SHA-256"
        char base_quarter "점수를 계산한 데이터 분기"
        datetime created_at
    }
    recommendation_item {
        bigint recommendation_id PK, FK
        tinyint item_rank PK "1~3"
        char alley_code FK
        decimal score "0~100"
        json score_detail "지표별 백분위·가중치"
        text reason_text "장점 설명"
        text caution_text "주의할 점"
        varchar reason_source "LLM / TEMPLATE"
    }
    alley_trend {
        char quarter PK
        varchar category_code PK "ETC = 전체"
        char alley_code PK, FK
        smallint trend_rank "서울 전체 순위"
        decimal score
        json score_detail
    }
    alley_photo {
        char alley_code PK, FK
        varchar image_url "TourAPI 원본, 없으면 NULL"
        varchar thumbnail_url
        varchar source_title "출처 표기용 장소명"
        varchar license_type "공공누리 유형"
        smallint distance_m
        datetime fetched_at
    }
    alley ||--o{ alley_population : "분기별 유동인구"
    alley ||--o{ alley_store_stat : "분기·업종별 점포"
    category ||--o{ alley_store_stat : "업종"
    alley ||--o{ alley_change : "분기별 변화지표"
    alley ||--|| alley_facility : "집객시설"
    alley ||--|| alley_transit : "가까운 역"
    subway_station ||--o{ alley_transit : "최근접 역"
    rone_region ||--o{ rone_region_dong : "포함 행정동"
    rone_region ||--o{ district_rent_stat : "분기별 시세"
    alley }o..o{ rone_region_dong : "dong_code로 논리 연결"
    users ||--o{ saved_alley : "저장"
    users ||--o{ password_reset_token : "재설정 링크"
    alley ||--o{ saved_alley : "저장됨"
    users |o--o{ recommendation : "내 추천"
    recommendation ||--|{ recommendation_item : "상위 3곳"
    alley ||--o{ recommendation_item : "추천됨"
    alley ||--o{ alley_trend : "분기별 순위"
    alley ||--o| alley_photo : "대표 사진"
```

## 관계 정리

| 부모 | 자식 | 관계 | 연결 컬럼 | 삭제 시 |
|---|---|---|---|---|
| alley | alley_population | 1 : N | alley_code | 제한 |
| alley | alley_store_stat | 1 : N | alley_code | 제한 |
| category | alley_store_stat | 1 : N | category_code | 제한 |
| alley | alley_change | 1 : N | alley_code | 제한 |
| alley | alley_facility | 1 : 1 | alley_code | 제한 |
| alley | alley_transit | 1 : 1 | alley_code | 제한 |
| subway_station | alley_transit | 1 : N | nearest_station_id | 제한 |
| rone_region | rone_region_dong | 1 : N | rone_region_code | 제한 |
| rone_region | district_rent_stat | 1 : N | rone_region_code | 제한 |
| alley | rone_region_dong | N : M (논리) | dong_code | 외래키 없음 |
| users | saved_alley | 1 : N | user_id | 함께 삭제 |
| users | password_reset_token | 1 : N | user_id | 함께 삭제 |
| alley | saved_alley | 1 : N | alley_code | 제한 |
| users | recommendation | 1 : N (선택) | user_id | NULL로 변경 |
| recommendation | recommendation_item | 1 : 1~3 | recommendation_id | 함께 삭제 |
| alley | recommendation_item | 1 : N | alley_code | 제한 |
| alley | alley_trend | 1 : N | alley_code | 제한 |
| alley | alley_photo | 1 : 0~1 | alley_code | 제한 |

공공데이터는 서비스가 지우지 않으므로 모두 "제한"(기본값)으로 둠. 탈퇴 시 저장 목록은 같이 지우고, 추천 기록은 익명으로 남겨 통계에 쓸 수 있게 함.

## 주요 조회 흐름

1. **골목 상세**: `alley` → 최신 분기 `alley_population`, `alley_store_stat`, `alley_change` + `alley_facility`, `alley_transit`(가장 가까운 역)
2. **추천 점수**: 기준 분기의 전체 골목을 `idx_population_quarter`, `idx_store_category_quarter`로 한 번에 읽고 백분위 계산
3. **임대 시세**: `alley.dong_code` → `rone_region_dong` → `district_rent_stat`
   - 연결되는 상권이 여러 개면 값 평균
   - 연결이 없으면 `rone_region.code = 500002`(서울 전체) 값을 쓰고 화면에 "서울 평균 기준" 표시
4. **비로그인 추천 이어 붙이기**: 추천 생성 시 `claim_token`(UUID)을 응답에 주고, 로그인 후 토큰으로 `user_id`를 채운 뒤 토큰을 NULL로 비움
5. **같은 조건 재사용**: `condition_hash` + `base_quarter`가 같은 추천이 있으면 LLM을 다시 부르지 않고 결과를 복사함

## 설계 결정

| 결정 | 이유 |
|---|---|
| 분기를 `CHAR(5)` 문자열로 저장 | 원본 형식(20262) 그대로 비교·정렬 가능. 날짜 타입으로 바꾸면 분기 표현이 어색함 |
| 폐업률 컬럼을 저장하지 않음 | 원본 `폐업_률`에 100% 초과값 227행(전체 상권 기준, 최대 450%). 개수로 다시 계산하는 쪽이 정확함 |
| 좌표를 TM과 위경도 둘 다 저장 | 원본(EPSG:5181)을 남겨 변환 오류를 추적할 수 있게 함. 지도는 위경도 사용 |
| `display_name` 별도 컬럼 | 상권명이 랜드마크형이라 위치를 알기 어려움. 행정동을 붙인 이름을 미리 만들어 둠 |
| R-ONE을 행정동 기준 수동 매핑 | R-ONE이 상권 경계를 공개하지 않음. 신뢰도(상/중/하)를 같이 저장해 근거를 남김 |
| 서울 전체를 `rone_region`의 한 행으로 | 대체값 조회를 특별 처리 없이 같은 쿼리로 처리 |
| `score_detail` JSON 저장 | 나중에 가중치를 바꿔도 당시 점수 근거를 재현·표시할 수 있음 |
| 테이블명 `users`, 컬럼명 `item_rank` | `user`, `rank`는 MySQL 8 예약어와 겹쳐 JPA에서 따옴표 처리가 필요해짐 |
| `alley_facility`는 골목당 1행 | 버스정거장 수가 22개 분기 동안 한 번도 바뀌지 않음. 분기별로 쌓으면 같은 값이 22번 반복됨 |
| 시설 없는 골목 38곳을 0으로 채움 | 원본은 시설이 없으면 행 자체가 없음. 조회할 때마다 NULL 처리하지 않도록 적재 단계에서 채움 |
| 가장 가까운 역을 적재 단계에서 계산 | 골목·역 위치가 바뀌지 않아 요청마다 1,090 × 784번 거리 계산을 할 필요가 없음 |
| 수도권 역을 모두 남김 | 서울 경계 근처 골목은 경기·인천 역이 더 가까울 수 있음 |
| 같은 이름 역을 거리로 구분 | 5호선 양평과 경의중앙선 양평은 이름이 같지만 53km 떨어짐. 1km 안의 같은 이름만 한 역으로 봄 |
| `alley_trend` 미리 계산 | 원천 데이터가 분기 단위라 요청마다 계산할 필요가 없음 |
| `alley_trend`에 업종·`score_detail` 저장 | 업종마다 경쟁도·안정성이 달라 순위가 다름. 근거 JSON을 같이 두면 검색 정렬(유동인구·임대료·경쟁)과 요약 문구를 다시 계산하지 않아도 됨 |

## 테이블 명세

### 1. 공공데이터: 서울시 상권분석서비스 + 역사마스터 (CSV 적재 완료)

#### `alley`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| code | char(7) | N | PK | 상권 코드 |
| name | varchar(50) | N |  | 상권명(랜드마크형) |
| display_name | varchar(80) | N |  | 화면 표시명: 행정동 · 상권명 |
| gu_code | char(5) | N |  |  |
| gu_name | varchar(10) | N |  |  |
| dong_code | char(8) | N |  | 행정동 코드 |
| dong_name | varchar(20) | N |  |  |
| x_tm | int(11) | N |  | 원본 좌표 EPSG:5181 |
| y_tm | int(11) | N |  |  |
| lat | decimal(9,6) | N |  | WGS84 |
| lng | decimal(9,6) | N |  |  |
| area_m2 | int(11) | N |  |  |
| has_rone_region | boolean (tinyint(1)) | N |  | R-ONE 상권에 연결되는지 |

#### `alley_population`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| alley_code | char(7) | N | PK,FK |  |
| quarter | char(5) | N | PK | 예: 20262 = 2026년 2분기 |
| total | int(11) | N |  |  |
| male | int(11) | N |  |  |
| female | int(11) | N |  |  |
| age_10 | int(11) | N |  |  |
| age_20 | int(11) | N |  |  |
| age_30 | int(11) | N |  |  |
| age_40 | int(11) | N |  |  |
| age_50 | int(11) | N |  |  |
| age_60_plus | int(11) | N |  |  |
| time_00_06 | int(11) | N |  |  |
| time_06_11 | int(11) | N |  |  |
| time_11_14 | int(11) | N |  |  |
| time_14_17 | int(11) | N |  |  |
| time_17_21 | int(11) | N |  |  |
| time_21_24 | int(11) | N |  |  |
| mon | int(11) | N |  |  |
| tue | int(11) | N |  |  |
| wed | int(11) | N |  |  |
| thu | int(11) | N |  |  |
| fri | int(11) | N |  |  |
| sat | int(11) | N |  |  |
| sun | int(11) | N |  |  |

#### `alley_store_stat`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| alley_code | char(7) | N | PK,FK |  |
| quarter | char(5) | N | PK |  |
| category_code | varchar(10) | N | PK,FK |  |
| store_count | int(11) | N |  |  |
| franchise_count | int(11) | N |  |  |
| open_count | int(11) | N |  |  |
| close_count | int(11) | N |  |  |

#### `category`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| code | varchar(10) | N | PK | 예: CS100010 |
| name | varchar(30) | N |  | 예: 커피-음료 |

#### `alley_change`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| alley_code | char(7) | N | PK,FK |  |
| quarter | char(5) | N | PK |  |
| change_code | char(2) | N |  | HH 정체 / HL 상권축소 / LH 상권확장 / LL 다이나믹 |
| change_name | varchar(10) | N |  |  |
| avg_open_months | int(11) | N |  | 운영 중 점포 평균 영업 개월 |
| avg_closed_months | int(11) | N |  | 폐업 점포 평균 영업 개월 |

#### `alley_facility`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| alley_code | char(7) | N | PK, FK |  |
| quarter | char(5) | N |  | 원본 기준 분기 |
| facility_total | int(11) | N |  | 집객시설 전체 |
| government | int(11) | N |  |  |
| bank | int(11) | N |  |  |
| general_hospital | int(11) | N |  |  |
| hospital | int(11) | N |  |  |
| pharmacy | int(11) | N |  |  |
| kindergarten | int(11) | N |  |  |
| elementary_school | int(11) | N |  |  |
| middle_school | int(11) | N |  |  |
| high_school | int(11) | N |  |  |
| university | int(11) | N |  |  |
| department_store | int(11) | N |  |  |
| supermarket | int(11) | N |  |  |
| theater | int(11) | N |  |  |
| lodging | int(11) | N |  |  |
| subway_station | int(11) | N |  | 영역 안 지하철역. 골목 4.7%만 1개 이상 |
| bus_stop | int(11) | N |  | 영역 안 버스정거장. 골목 82%가 1개 이상 |

#### `subway_station`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| id | int(11) | N | PK | 역사_ID |
| name | varchar(30) | N |  |  |
| line | varchar(20) | N |  |  |
| lat | decimal(9,6) | N |  |  |
| lng | decimal(9,6) | N |  |  |

#### `alley_transit`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| alley_code | char(7) | N | PK, FK |  |
| nearest_station_id | int(11) | N | FK |  |
| nearest_station_name | varchar(30) | N |  |  |
| nearest_station_lines | varchar(60) | N |  | 같은 역의 호선 목록, 쉼표 구분 |
| nearest_distance_m | int(11) | N |  | 직선거리(m) |
| stations_within_500m | int(11) | N |  | 500m 안 역 수 (환승역은 1개로 셈) |

### 2. 공공데이터: 한국부동산원 R-ONE

#### `rone_region`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| code | int(11) | N | PK | R-ONE ITM_ID. 500002 = 서울 전체 |
| name | varchar(20) | N |  |  |
| group_name | varchar(20) | Y |  | 도심/강남/영등포신촌/기타. 서울 전체는 NULL |

#### `rone_region_dong`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| rone_region_code | int(11) | N | PK,FK |  |
| dong_code | char(8) | N | PK |  |
| dong_name | varchar(20) | N |  |  |
| confidence | char(1) | N |  | 수동 매핑 신뢰도 상/중/하 |

#### `district_rent_stat`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| rone_region_code | int(11) | N | PK,FK |  |
| quarter | char(5) | N | PK |  |
| vacancy_rate_1f | decimal(5,2) | Y |  | 일반 상가 1층 공실률(%) |
| vacancy_rate_small | decimal(5,2) | Y |  | 소규모 상가 공실률(%) |
| rent_per_m2 | decimal(8,2) | Y |  | 소규모 상가 ㎡당 임대료. 단위는 R-ONE 응답의 UI_NM 확인 후 확정 |
| fetched_at | datetime | N |  |  |

### 3. 서비스 데이터

#### `users`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| id | bigint(20) | N | PK |  |
| email | varchar(255) | N | UK |  |
| password_hash | varchar(255) | N |  |  |
| nickname | varchar(30) | Y |  |  |
| preferred_category_code | varchar(10) | Y |  | 마이 > 프로필의 관심 업종 (CAFE·FOOD 등 앱 업종) |
| startup_stage | varchar(20) | N |  | IDEA·PREPARING·OPERATING |
| marketing_agreed | tinyint(1) | N |  | 이벤트·혜택 알림 동의 |
| location_agreed | tinyint(1) | N |  | 위치 정보 이용 동의 |
| terms_agreed_at | datetime | N |  | 필수 약관 동의 시각 |
| created_at | datetime | N |  |  |
| updated_at | datetime | N |  |  |

#### `saved_alley`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| user_id | bigint(20) | N | PK,FK |  |
| alley_code | char(7) | N | PK,FK |  |
| score | tinyint(4) | Y |  | 저장할 때 보던 점수 |
| score_basis | varchar(10) | N |  | CONDITIONS·TREND |
| created_at | datetime | N |  |  |

#### `password_reset_token`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| token_hash | char(64) | N | PK | 링크 토큰의 SHA-256 (원문은 저장하지 않음) |
| user_id | bigint(20) | N | FK |  |
| expires_at | datetime | N |  | 발급 후 30분 |
| used_at | datetime | Y |  | 사용하면 기록 |
| created_at | datetime | N |  |  |

#### `recommendation`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| id | bigint(20) | N | PK |  |
| user_id | bigint(20) | Y | FK | 비로그인 추천은 NULL |
| claim_token | char(36) | Y | UK | 비로그인 추천을 로그인 후 내 기록으로 가져올 때 쓰는 일회용 토큰(UUID) |
| conditions | json | N |  | 업종·예산·지역·운영 형태·중요 요소 |
| condition_hash | char(64) | N |  | 정렬한 조건 JSON의 SHA-256. 같은 조건 재요청 시 재사용 |
| base_quarter | char(5) | N |  | 점수를 계산한 데이터 분기 |
| created_at | datetime | N |  |  |

#### `recommendation_item`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| recommendation_id | bigint(20) | N | PK,FK |  |
| item_rank | tinyint(4) | N | PK | 1~3. rank는 MySQL 8 예약어라 피함 |
| alley_code | char(7) | N | FK |  |
| score | decimal(5,2) | N |  | 0~100 |
| score_detail | json | N |  | 지표별 백분위·가중치. 점수 재현과 화면 근거 표시에 사용 |
| reason_text | text | Y |  | 장점 설명 |
| caution_text | text | Y |  | 주의할 점 |
| reason_source | varchar(10) | N |  | LLM / TEMPLATE |

#### `alley_trend`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| quarter | char(5) | N | PK |  |
| category_code | varchar(10) | N | PK | `CAFE` 등 6개. `ETC`는 전 업종 합계라 "전체" 순위로 사용 |
| alley_code | char(7) | N | PK,FK |  |
| trend_rank | smallint(6) | N | UK | 서울 전체 순위. (quarter, category_code, trend_rank) 유니크 |
| score | decimal(5,2) | N |  | 0~100 |
| score_detail | json | N |  | 지표별 백분위·가중치 (`recommendation_item.score_detail`과 같은 형식) |


#### `alley_photo`

| 컬럼 | 타입 | NULL | 키 | 설명 |
|---|---|---|---|---|
| alley_code | char(7) | N | PK,FK |  |
| image_url | varchar(255) | Y |  | 원본. 근처에 사진이 없으면 NULL |
| thumbnail_url | varchar(255) | Y |  | 목록용 작은 이미지 (없으면 원본) |
| source_title | varchar(100) | Y |  | 사진 속 장소명 (출처 표기용) |
| license_type | varchar(10) | Y |  | 공공누리 유형 `Type1`·`Type3` |
| distance_m | smallint(6) | Y |  | 골목 중심에서 장소까지 거리 |
| fetched_at | datetime | N |  | 조회 시각. 사진이 없어도 기록해 다시 조회하지 않음 |

## 아직 없는 것 (2차)

- `alley_sales`: 추정매출(서울시 상권분석 추정매출-상권). 매출 추이 차트용
- 소셜 로그인 계정 연결 테이블
- 저장한 골목 메모·알림 설정

## 변경 이력

| 버전 | 날짜 | 내용 |
|---|---|---|
| v1 | 2026-12-02 | 최초 작성 (테이블 12개) |
| v1.6 | 2026-12-02 | `users`: 관심 업종을 앱 업종으로 바꾸고 category FK 제거, `startup_stage`·`marketing_agreed`·`location_agreed`·`terms_agreed_at` 추가 / `saved_alley`: `score`·`score_basis` 추가 / `password_reset_token` 추가 |
| v1.5 | 2026-12-02 | `alley_photo` 추가 (TourAPI 골목 사진) |
| v1.4 | 2026-12-02 | `alley_trend`에 `category_code`(PK)·`score_detail` 추가 |
| v1.3 | 2026-12-02 | `subway_station`, `alley_transit` 추가 (역사마스터, 가장 가까운 역·거리) |
| v1.2 | 2026-12-02 | `alley_facility` 추가 (집객시설-상권, 접근성 지표용) |
| v1.1 | 2026-12-02 | `rone_region`, `alley_trend` 추가 / 추천에 `claim_token`·`condition_hash`·`base_quarter`, 추천 항목에 `score_detail`·`caution_text`·`reason_source` 추가 / `users`에 `nickname`·`preferred_category_code`·`updated_at` 추가 / `rank` → `item_rank` |
