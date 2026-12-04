-- BlockPick 스키마 v1.6 (docs/erd.md 기준)
-- v1 → v1.1 변경
--   1) rone_region 추가: R-ONE 상권 코드표. 서울 전체(500002)도 한 줄로 넣어 "서울 평균" 대체값을 같은 방식으로 조회
--   2) rone_region_dong: region_name 제거(rone_region으로 정규화), rone_region FK 추가
--   3) recommendation: 비로그인 추천 이어 붙이기(claim_token), 같은 조건 재사용(condition_hash), 데이터 기준 분기(base_quarter) 추가
--   4) recommendation_item: 점수 근거(score_detail), 주의할 점(caution_text), 설명 출처(reason_source) 추가
--   5) users: nickname, preferred_category_code, updated_at 추가
--   6) alley_trend 추가: 홈 "뜨는 골목" 순위를 분기마다 미리 계산해 저장 (5단계에서 채움)
-- v1.1 → v1.2 변경
--   7) alley_facility 추가: 집객시설-상권. 접근성 지표(버스정거장·지하철역)와 상세 화면 표시용
-- v1.2 → v1.3 변경
--   8) subway_station, alley_transit 추가: 역사마스터 좌표로 골목별 가장 가까운 역과 거리를 미리 계산
-- v1.3 → v1.4 변경
--   9) alley_trend: 업종별 순위(category_code)와 점수 근거(score_detail) 추가
-- v1.4 → v1.5 변경
--  10) alley_photo 추가: 한국관광공사 TourAPI로 골목 근처 사진을 찾아 저장
-- v1.5 → v1.6 변경
--  11) users: 관심 업종을 앱 업종(CAFE 등)으로 바꾸고 category FK 제거, 창업 단계·알림·위치 동의·약관 동의 시각 추가
--  12) saved_alley: 저장할 때 보던 점수와 점수 기준 추가
--  13) password_reset_token 추가: 비밀번호 재설정 링크 토큰(해시로 저장)
SET NAMES utf8mb4;

-- =========================================================
-- 1. 공공데이터: 서울시 상권분석서비스 (CSV 적재)
-- =========================================================
CREATE TABLE alley (
    code            CHAR(7)       NOT NULL COMMENT '상권 코드',
    name            VARCHAR(50)   NOT NULL COMMENT '상권명(랜드마크형)',
    display_name    VARCHAR(80)   NOT NULL COMMENT '화면 표시명: 행정동 · 상권명',
    gu_code         CHAR(5)       NOT NULL,
    gu_name         VARCHAR(10)   NOT NULL,
    dong_code       CHAR(8)       NOT NULL COMMENT '행정동 코드',
    dong_name       VARCHAR(20)   NOT NULL,
    x_tm            INT           NOT NULL COMMENT '원본 좌표 EPSG:5181',
    y_tm            INT           NOT NULL,
    lat             DECIMAL(9,6)  NOT NULL COMMENT 'WGS84',
    lng             DECIMAL(9,6)  NOT NULL,
    area_m2         INT           NOT NULL,
    has_rone_region BOOLEAN       NOT NULL DEFAULT FALSE COMMENT 'R-ONE 상권에 연결되는지',
    PRIMARY KEY (code),
    INDEX idx_alley_dong (dong_code),
    INDEX idx_alley_gu (gu_code)
) COMMENT '골목상권 1,090곳';

CREATE TABLE alley_population (
    alley_code  CHAR(7) NOT NULL,
    quarter     CHAR(5) NOT NULL COMMENT '예: 20262 = 2026년 2분기',
    total       INT NOT NULL,
    male        INT NOT NULL,
    female      INT NOT NULL,
    age_10      INT NOT NULL,
    age_20      INT NOT NULL,
    age_30      INT NOT NULL,
    age_40      INT NOT NULL,
    age_50      INT NOT NULL,
    age_60_plus INT NOT NULL,
    time_00_06  INT NOT NULL,
    time_06_11  INT NOT NULL,
    time_11_14  INT NOT NULL,
    time_14_17  INT NOT NULL,
    time_17_21  INT NOT NULL,
    time_21_24  INT NOT NULL,
    mon INT NOT NULL, tue INT NOT NULL, wed INT NOT NULL, thu INT NOT NULL,
    fri INT NOT NULL, sat INT NOT NULL, sun INT NOT NULL,
    PRIMARY KEY (alley_code, quarter),
    -- 점수 계산 때 "특정 분기의 전체 골목"을 읽으므로 분기 단독 인덱스가 필요함
    INDEX idx_population_quarter (quarter),
    CONSTRAINT fk_population_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
) COMMENT '길단위 유동인구 (분기)';

CREATE TABLE category (
    code VARCHAR(10) NOT NULL COMMENT '예: CS100010',
    name VARCHAR(30) NOT NULL COMMENT '예: 커피-음료',
    PRIMARY KEY (code)
) COMMENT '서비스 업종 100개';

CREATE TABLE alley_store_stat (
    alley_code      CHAR(7)     NOT NULL,
    quarter         CHAR(5)     NOT NULL,
    category_code   VARCHAR(10) NOT NULL,
    store_count     INT NOT NULL,
    franchise_count INT NOT NULL,
    open_count      INT NOT NULL,
    close_count     INT NOT NULL,
    PRIMARY KEY (alley_code, quarter, category_code),
    INDEX idx_store_category_quarter (category_code, quarter),
    CONSTRAINT fk_store_alley FOREIGN KEY (alley_code) REFERENCES alley (code),
    CONSTRAINT fk_store_category FOREIGN KEY (category_code) REFERENCES category (code)
) COMMENT '골목 x 분기 x 업종 점포 수. 폐업률은 원본 이상치(최대 450%) 때문에 저장하지 않고 서버에서 계산';

CREATE TABLE alley_change (
    alley_code        CHAR(7)     NOT NULL,
    quarter           CHAR(5)     NOT NULL,
    change_code       CHAR(2)     NOT NULL COMMENT 'HH 정체 / HL 상권축소 / LH 상권확장 / LL 다이나믹',
    change_name       VARCHAR(10) NOT NULL,
    avg_open_months   INT NOT NULL COMMENT '운영 중 점포 평균 영업 개월',
    avg_closed_months INT NOT NULL COMMENT '폐업 점포 평균 영업 개월',
    PRIMARY KEY (alley_code, quarter),
    INDEX idx_change_quarter (quarter),
    CONSTRAINT fk_change_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
) COMMENT '상권변화지표 (분기)';

-- 시설 수는 분기마다 거의 바뀌지 않아 최신 분기 한 장만 저장함 (골목당 1행)
CREATE TABLE alley_facility (
    alley_code        CHAR(7) NOT NULL,
    quarter           CHAR(5) NOT NULL COMMENT '원본 기준 분기',
    facility_total    INT NOT NULL COMMENT '집객시설 전체',
    government        INT NOT NULL,
    bank              INT NOT NULL,
    general_hospital  INT NOT NULL,
    hospital          INT NOT NULL,
    pharmacy          INT NOT NULL,
    kindergarten      INT NOT NULL,
    elementary_school INT NOT NULL,
    middle_school     INT NOT NULL,
    high_school       INT NOT NULL,
    university        INT NOT NULL,
    department_store  INT NOT NULL,
    supermarket       INT NOT NULL,
    theater           INT NOT NULL,
    lodging           INT NOT NULL,
    subway_station    INT NOT NULL COMMENT '영역 안 지하철역. 골목 4.7%만 1개 이상',
    bus_stop          INT NOT NULL COMMENT '영역 안 버스정거장. 골목 82%가 1개 이상',
    PRIMARY KEY (alley_code),
    CONSTRAINT fk_facility_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
) COMMENT '집객시설 (시설이 없는 골목 38곳은 0으로 채움)';

-- 역사마스터 정보. 환승역은 호선마다 한 줄씩 있음
CREATE TABLE subway_station (
    id   INT          NOT NULL COMMENT '역사_ID',
    name VARCHAR(30)  NOT NULL,
    line VARCHAR(20)  NOT NULL,
    lat  DECIMAL(9,6) NOT NULL,
    lng  DECIMAL(9,6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_station_name (name)
) COMMENT '수도권 지하철역 784행 (서울 경계 근처 골목을 위해 경기·인천 포함)';

-- 거리는 요청마다 계산할 필요가 없어 적재 단계에서 한 번 계산함 (역 중심 좌표 기준, 출구 기준 아님)
CREATE TABLE alley_transit (
    alley_code            CHAR(7)     NOT NULL,
    nearest_station_id    INT         NOT NULL,
    nearest_station_name  VARCHAR(30) NOT NULL,
    nearest_station_lines VARCHAR(60) NOT NULL COMMENT '같은 역의 호선 목록, 쉼표 구분',
    nearest_distance_m    INT         NOT NULL COMMENT '직선거리(m)',
    stations_within_500m  INT         NOT NULL COMMENT '500m 안 역 수 (환승역은 1개로 셈)',
    PRIMARY KEY (alley_code),
    CONSTRAINT fk_transit_alley FOREIGN KEY (alley_code) REFERENCES alley (code),
    CONSTRAINT fk_transit_station FOREIGN KEY (nearest_station_id) REFERENCES subway_station (id)
) COMMENT '골목별 가장 가까운 지하철역';

-- =========================================================
-- 2. 공공데이터: 한국부동산원 R-ONE
-- =========================================================
CREATE TABLE rone_region (
    code       INT         NOT NULL COMMENT 'R-ONE ITM_ID. 500002 = 서울 전체',
    name       VARCHAR(20) NOT NULL,
    group_name VARCHAR(20) NULL     COMMENT '도심/강남/영등포신촌/기타. 서울 전체는 NULL',
    PRIMARY KEY (code)
) COMMENT 'R-ONE 서울 상권 68곳 + 서울 전체';

-- 한 행정동이 여러 상권에 걸칠 수 있어 (상권, 행정동) 쌍을 키로 둠.
-- dong_code는 골목상권이 없는 행정동(예: 명동)도 있어 alley를 참조하지 않음
CREATE TABLE rone_region_dong (
    rone_region_code INT         NOT NULL,
    dong_code        CHAR(8)     NOT NULL,
    dong_name        VARCHAR(20) NOT NULL,
    confidence       CHAR(1)     NOT NULL COMMENT '수동 매핑 신뢰도 상/중/하',
    PRIMARY KEY (rone_region_code, dong_code),
    INDEX idx_rone_dong (dong_code),
    CONSTRAINT fk_rone_dong_region FOREIGN KEY (rone_region_code) REFERENCES rone_region (code)
) COMMENT 'R-ONE 상권 → 행정동 수동 매핑 121행';

CREATE TABLE district_rent_stat (
    rone_region_code   INT          NOT NULL,
    quarter            CHAR(5)      NOT NULL,
    vacancy_rate_1f    DECIMAL(5,2) NULL COMMENT '일반 상가 1층 공실률(%)',
    vacancy_rate_small DECIMAL(5,2) NULL COMMENT '소규모 상가 공실률(%)',
    rent_per_m2        DECIMAL(8,2) NULL COMMENT '소규모 상가 ㎡당 임대료. 단위는 R-ONE 응답의 UI_NM 확인 후 확정',
    fetched_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (rone_region_code, quarter),
    CONSTRAINT fk_rent_region FOREIGN KEY (rone_region_code) REFERENCES rone_region (code)
) COMMENT 'R-ONE API 분기 배치로 채움 (7단계)';

-- =========================================================
-- 3. 서비스 데이터
-- =========================================================
-- user는 DB마다 예약어와 겹칠 수 있어 users로 둠
CREATE TABLE users (
    id                      BIGINT       NOT NULL AUTO_INCREMENT,
    email                   VARCHAR(255) NOT NULL,
    password_hash           VARCHAR(255) NOT NULL,
    nickname                VARCHAR(30)  NULL,
    preferred_category_code VARCHAR(10)  NULL     COMMENT '마이 > 프로필의 관심 업종 (CAFE·FOOD 등 앱 업종)',
    startup_stage           VARCHAR(20)  NOT NULL DEFAULT 'PREPARING' COMMENT 'IDEA·PREPARING·OPERATING',
    marketing_agreed        BOOLEAN      NOT NULL DEFAULT FALSE COMMENT '이벤트·혜택 알림 동의',
    location_agreed         BOOLEAN      NOT NULL DEFAULT FALSE COMMENT '위치 정보 이용 동의',
    terms_agreed_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '필수 약관(서비스·개인정보·만 14세) 동의 시각',
    created_at              DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
);

CREATE TABLE saved_alley (
    user_id     BIGINT      NOT NULL,
    alley_code  CHAR(7)     NOT NULL,
    score       TINYINT     NULL     COMMENT '저장할 때 보던 점수',
    score_basis VARCHAR(10) NOT NULL DEFAULT 'TREND' COMMENT 'CONDITIONS(추천 조건 점수)·TREND(분기 순위 점수)',
    created_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, alley_code),
    INDEX idx_saved_alley (alley_code),
    CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_saved_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
);

-- 비밀번호 재설정 링크. 원문 토큰은 메일(개발 중엔 서버 로그)로만 보내고 DB에는 해시만 저장함
CREATE TABLE password_reset_token (
    token_hash CHAR(64) NOT NULL COMMENT '링크 토큰의 SHA-256',
    user_id    BIGINT   NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at    DATETIME NULL     COMMENT '사용하면 기록해 다시 못 쓰게 함',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (token_hash),
    INDEX idx_reset_user (user_id),
    CONSTRAINT fk_reset_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE recommendation (
    id             BIGINT   NOT NULL AUTO_INCREMENT,
    user_id        BIGINT   NULL     COMMENT '비로그인 추천은 NULL',
    claim_token    CHAR(36) NULL     COMMENT '비로그인 추천을 로그인 후 내 기록으로 가져올 때 쓰는 일회용 토큰(UUID)',
    conditions     JSON     NOT NULL COMMENT '업종·예산·지역·운영 형태·중요 요소',
    condition_hash CHAR(64) NOT NULL COMMENT '정렬한 조건 JSON의 SHA-256. 같은 조건 재요청 시 재사용',
    base_quarter   CHAR(5)  NOT NULL COMMENT '점수를 계산한 데이터 분기',
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_recommendation_user (user_id, created_at),
    INDEX idx_recommendation_cache (condition_hash, base_quarter),
    UNIQUE KEY uk_recommendation_claim (claim_token),
    CONSTRAINT fk_recommendation_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE recommendation_item (
    recommendation_id BIGINT       NOT NULL,
    item_rank         TINYINT      NOT NULL COMMENT '1~3. rank는 MySQL 8 예약어라 피함',
    alley_code        CHAR(7)      NOT NULL,
    score             DECIMAL(5,2) NOT NULL COMMENT '0~100',
    score_detail      JSON         NOT NULL COMMENT '지표별 백분위·가중치. 점수 재현과 화면 근거 표시에 사용',
    reason_text       TEXT         NULL     COMMENT '장점 설명',
    caution_text      TEXT         NULL     COMMENT '주의할 점',
    reason_source     VARCHAR(10)  NOT NULL DEFAULT 'TEMPLATE' COMMENT 'LLM / TEMPLATE',
    PRIMARY KEY (recommendation_id, item_rank),
    INDEX idx_item_alley (alley_code),
    CONSTRAINT fk_item_recommendation FOREIGN KEY (recommendation_id) REFERENCES recommendation (id) ON DELETE CASCADE,
    CONSTRAINT fk_item_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
);

-- 홈 "뜨는 골목"·순위·검색. 원천 데이터가 분기 단위라 분기·업종마다 한 번 계산해 저장함
CREATE TABLE alley_trend (
    quarter       CHAR(5)      NOT NULL,
    category_code VARCHAR(10)  NOT NULL COMMENT 'CAFE·FOOD 등. ETC는 전 업종 합계라 "전체" 순위로 사용',
    alley_code    CHAR(7)      NOT NULL,
    trend_rank    SMALLINT     NOT NULL COMMENT '서울 전체 순위',
    score         DECIMAL(5,2) NOT NULL COMMENT '0~100',
    score_detail  JSON         NOT NULL COMMENT '지표별 백분위·가중치',
    PRIMARY KEY (quarter, category_code, alley_code),
    UNIQUE KEY uk_trend_rank (quarter, category_code, trend_rank),
    CONSTRAINT fk_trend_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
) COMMENT '분기 배치로 채움';

-- 골목 대표 사진. 한국관광공사 TourAPI 위치기반 조회로 근처 장소 사진을 골라 저장함
CREATE TABLE alley_photo (
    alley_code    CHAR(7)      NOT NULL,
    image_url     VARCHAR(255) NULL     COMMENT '원본. 근처에 사진이 없으면 NULL',
    thumbnail_url VARCHAR(255) NULL     COMMENT '목록용 작은 이미지',
    source_title  VARCHAR(100) NULL     COMMENT '사진 속 장소명 (출처 표기용)',
    license_type  VARCHAR(10)  NULL     COMMENT '공공누리 유형 (Type1·Type3)',
    distance_m    SMALLINT     NULL     COMMENT '골목 중심에서 장소까지 거리',
    fetched_at    DATETIME     NOT NULL COMMENT '조회 시각. 사진이 없어도 기록해 다시 조회하지 않음',
    PRIMARY KEY (alley_code),
    CONSTRAINT fk_photo_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
) COMMENT 'TourAPI 배치로 채움';

-- 골목 안전 정보: 국토안전관리원 전통시장 대장과 행정안전부 시설 key 매핑 (data/market_safety.py가 만듦)
-- 점검 결과는 저장하지 않고 조회할 때 행정안전부 API에서 받아 백엔드가 캐시함
CREATE TABLE market_safety (
    id             BIGINT        NOT NULL AUTO_INCREMENT,
    kalis_fclty_no VARCHAR(20)   NOT NULL COMMENT '국토안전관리원 시설물번호 (TM2015-0000199)',
    market_name    VARCHAR(50)   NOT NULL,
    mois_fclty_cd  VARCHAR(20)   NULL     COMMENT '행정안전부 시설 key. 못 찾으면 NULL',
    lat            DECIMAL(10,7) NULL,
    lng            DECIMAL(10,7) NULL,
    address        VARCHAR(100)  NULL,
    matched        BOOLEAN       NOT NULL DEFAULT FALSE COMMENT '행정안전부 시설과 연결됐는지',
    PRIMARY KEY (id),
    UNIQUE KEY uk_market_safety_mois (mois_fclty_cd)
) COMMENT 'CSV 적재';
