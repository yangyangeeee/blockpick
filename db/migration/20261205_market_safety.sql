-- 이미 만들어진 DB에 골목 안전 정보 테이블 추가 (db/sql은 빈 DB에서만 자동 실행되므로 따로 실행)
-- 실행: docker compose exec -T mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" blockpick' < db/migration/20261205_market_safety.sql
SET NAMES utf8mb4;

-- 골목 안전 정보: 국토안전관리원 전통시장 대장과 행정안전부 시설 key 매핑 (data/market_safety.py가 만듦)
-- 점검 결과는 저장하지 않고 조회할 때 행정안전부 API에서 받아 백엔드가 캐시함
CREATE TABLE IF NOT EXISTS market_safety (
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

-- 다시 실행해도 같은 결과가 되도록 비우고 적재
TRUNCATE TABLE market_safety;

LOAD DATA INFILE '/data/market_safety.csv' INTO TABLE market_safety
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES (kalis_fclty_no, market_name, @mois, @lat, @lng, @address, @matched)
SET mois_fclty_cd = NULLIF(@mois, ''), lat = NULLIF(@lat, ''), lng = NULLIF(@lng, ''),
    address = NULLIF(@address, ''), matched = (@matched = 'True');

SELECT COUNT(*) AS total, SUM(matched) AS matched FROM market_safety;
