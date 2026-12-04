-- 적재 후 행 수 확인용 (기대값: 1090 / 100 / 23961 / 282272 / 23980 / 1090 / 784 / 1090 / 69 / 121 / 102)
SELECT 'alley' AS tbl, COUNT(*) FROM alley
UNION ALL SELECT 'category', COUNT(*) FROM category
UNION ALL SELECT 'alley_population', COUNT(*) FROM alley_population
UNION ALL SELECT 'alley_store_stat', COUNT(*) FROM alley_store_stat
UNION ALL SELECT 'alley_change', COUNT(*) FROM alley_change
UNION ALL SELECT 'alley_facility', COUNT(*) FROM alley_facility
UNION ALL SELECT 'subway_station', COUNT(*) FROM subway_station
UNION ALL SELECT 'alley_transit', COUNT(*) FROM alley_transit
UNION ALL SELECT 'rone_region', COUNT(*) FROM rone_region
UNION ALL SELECT 'rone_region_dong', COUNT(*) FROM rone_region_dong
UNION ALL SELECT 'market_safety', COUNT(*) FROM market_safety;
