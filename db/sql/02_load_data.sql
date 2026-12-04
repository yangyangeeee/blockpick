-- 정제된 CSV(/data)를 적재. 부모 테이블(alley, category, rone_region)부터 넣어야 외래키 오류가 나지 않음
SET NAMES utf8mb4;

LOAD DATA INFILE '/data/alley.csv' INTO TABLE alley
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES
(code, name, display_name, gu_code, gu_name, dong_code, dong_name, x_tm, y_tm, lat, lng, area_m2, @has_rone)
SET has_rone_region = (@has_rone = 'True');

LOAD DATA INFILE '/data/category.csv' INTO TABLE category
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES (code, name);

LOAD DATA INFILE '/data/alley_population.csv' INTO TABLE alley_population
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES;

LOAD DATA INFILE '/data/alley_store_stat.csv' INTO TABLE alley_store_stat
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES;

LOAD DATA INFILE '/data/alley_change.csv' INTO TABLE alley_change
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES;

LOAD DATA INFILE '/data/alley_facility.csv' INTO TABLE alley_facility
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES;

LOAD DATA INFILE '/data/subway_station.csv' INTO TABLE subway_station
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES;

LOAD DATA INFILE '/data/alley_transit.csv' INTO TABLE alley_transit
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES;

LOAD DATA INFILE '/data/rone_region.csv' INTO TABLE rone_region
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES (code, name, @group_name)
SET group_name = NULLIF(@group_name, '');

LOAD DATA INFILE '/data/rone_region_dong.csv' INTO TABLE rone_region_dong
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES;

LOAD DATA INFILE '/data/market_safety.csv' INTO TABLE market_safety
CHARACTER SET utf8mb4 FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' LINES TERMINATED BY '\n'
IGNORE 1 LINES (kalis_fclty_no, market_name, @mois, @lat, @lng, @address, @matched)
SET mois_fclty_cd = NULLIF(@mois, ''), lat = NULLIF(@lat, ''), lng = NULLIF(@lng, ''),
    address = NULLIF(@address, ''), matched = (@matched = 'True');
