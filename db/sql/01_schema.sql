-- BlockPick 스키마 v1 (ERD v1 기준)
SET NAMES utf8mb4;

-- ===== 공공데이터 =====
CREATE TABLE alley (
    code            CHAR(7)       NOT NULL,
    name            VARCHAR(100)  NOT NULL,
    display_name    VARCHAR(150)  NOT NULL,
    gu_code         CHAR(5)       NOT NULL,
    gu_name         VARCHAR(20)   NOT NULL,
    dong_code       CHAR(8)       NOT NULL,
    dong_name       VARCHAR(30)   NOT NULL,
    x_tm            INT           NOT NULL,
    y_tm            INT           NOT NULL,
    lat             DECIMAL(9,6)  NOT NULL,
    lng             DECIMAL(9,6)  NOT NULL,
    area_m2         INT           NOT NULL,
    has_rone_region BOOLEAN       NOT NULL DEFAULT FALSE,
    PRIMARY KEY (code),
    INDEX idx_alley_dong (dong_code),
    INDEX idx_alley_gu (gu_code)
);

CREATE TABLE alley_population (
    alley_code  CHAR(7) NOT NULL,
    quarter     CHAR(5) NOT NULL,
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
    CONSTRAINT fk_population_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
);

CREATE TABLE category (
    code VARCHAR(10) NOT NULL,
    name VARCHAR(50) NOT NULL,
    PRIMARY KEY (code)
);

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
);

CREATE TABLE alley_change (
    alley_code        CHAR(7)     NOT NULL,
    quarter           CHAR(5)     NOT NULL,
    change_code       CHAR(2)     NOT NULL,
    change_name       VARCHAR(10) NOT NULL,
    avg_open_months   INT NOT NULL,
    avg_closed_months INT NOT NULL,
    PRIMARY KEY (alley_code, quarter),
    CONSTRAINT fk_change_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
);

-- 한 행정동이 여러 R-ONE 상권에 걸칠 수 있어 (상권, 행정동) 쌍을 키로 둠
CREATE TABLE rone_region_dong (
    rone_region_code INT         NOT NULL,
    region_name      VARCHAR(30) NOT NULL,
    dong_code        CHAR(8)     NOT NULL,
    dong_name        VARCHAR(30) NOT NULL,
    confidence       CHAR(1)     NOT NULL,
    PRIMARY KEY (rone_region_code, dong_code),
    INDEX idx_rone_dong (dong_code)
);

-- R-ONE API 배치로 채움 (CSV 적재 대상 아님)
CREATE TABLE district_rent_stat (
    rone_region_code   INT          NOT NULL,
    quarter            CHAR(5)      NOT NULL,
    vacancy_rate_1f    DECIMAL(5,2) NULL,
    vacancy_rate_small DECIMAL(5,2) NULL,
    rent_per_m2        DECIMAL(8,2) NULL,
    PRIMARY KEY (rone_region_code, quarter)
);

-- ===== 서비스 데이터 =====
-- user는 DB마다 예약어 충돌이 있어 users로 둠
CREATE TABLE users (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    email         VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
);

CREATE TABLE saved_alley (
    user_id    BIGINT   NOT NULL,
    alley_code CHAR(7)  NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, alley_code),
    CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_saved_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
);

CREATE TABLE recommendation (
    id         BIGINT   NOT NULL AUTO_INCREMENT,
    user_id    BIGINT   NULL,
    conditions JSON     NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_recommendation_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE TABLE recommendation_item (
    recommendation_id BIGINT       NOT NULL,
    `rank`            TINYINT      NOT NULL,
    alley_code        CHAR(7)      NOT NULL,
    score             DECIMAL(5,2) NOT NULL,
    reason_text       TEXT         NULL,
    PRIMARY KEY (recommendation_id, `rank`),
    CONSTRAINT fk_item_recommendation FOREIGN KEY (recommendation_id) REFERENCES recommendation (id) ON DELETE CASCADE,
    CONSTRAINT fk_item_alley FOREIGN KEY (alley_code) REFERENCES alley (code)
);
