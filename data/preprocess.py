"""서울시 상권분석서비스 CSV → BlockPick DB 적재용 테이블 CSV 변환.

실행 (레포 맨 위에서): python data/preprocess.py
  - 입력: data/raw/ 의 원본 CSV 4개 + data/rone_dong_mapping_draft.csv
  - 출력: db/data/ 에 테이블별 CSV 7개
다른 폴더를 쓰려면: python data/preprocess.py <원본 폴더> <출력 폴더>
"""
import sys
from pathlib import Path

import pandas as pd
from pyproj import Transformer

SOURCE_ENCODING = "cp949"
OUTPUT_ENCODING = "utf-8"
ALLEY_TYPE_CODE = "A"  # 골목상권
# 서울시 상권분석 좌표는 중부원점 TM(EPSG:5181). 연남동 주민센터 좌표로 검증함
SOURCE_CRS = "EPSG:5181"
TARGET_CRS = "EPSG:4326"

SOURCE_FILES = {
    "area": "영역-상권.csv",
    "population": "길단위인구-상권.csv",
    "store": "점포-상권.csv",
    "change": "상권변화지표-상권.csv",
}
DATA_DIR = Path(__file__).resolve().parent
DEFAULT_SOURCE_DIR = DATA_DIR / "raw"
DEFAULT_OUTPUT_DIR = DATA_DIR.parent / "db" / "data"
# R-ONE 매핑은 사람이 검수한 파일이라 raw가 아닌 data/ 바로 아래에 둠
RONE_MAPPING_PATH = DATA_DIR / "rone_dong_mapping_draft.csv"
# 서울 전체 행. R-ONE 상권에 연결되지 않는 골목은 이 코드의 값을 "서울 평균"으로 씀
SEOUL_REGION_CODE = 500002
SEOUL_REGION_NAME = "서울"

POPULATION_COLUMNS = {
    "총_유동인구_수": "total",
    "남성_유동인구_수": "male",
    "여성_유동인구_수": "female",
    "연령대_10_유동인구_수": "age_10",
    "연령대_20_유동인구_수": "age_20",
    "연령대_30_유동인구_수": "age_30",
    "연령대_40_유동인구_수": "age_40",
    "연령대_50_유동인구_수": "age_50",
    "연령대_60_이상_유동인구_수": "age_60_plus",
    "시간대_00_06_유동인구_수": "time_00_06",
    "시간대_06_11_유동인구_수": "time_06_11",
    "시간대_11_14_유동인구_수": "time_11_14",
    "시간대_14_17_유동인구_수": "time_14_17",
    "시간대_17_21_유동인구_수": "time_17_21",
    "시간대_21_24_유동인구_수": "time_21_24",
    "월요일_유동인구_수": "mon",
    "화요일_유동인구_수": "tue",
    "수요일_유동인구_수": "wed",
    "목요일_유동인구_수": "thu",
    "금요일_유동인구_수": "fri",
    "토요일_유동인구_수": "sat",
    "일요일_유동인구_수": "sun",
}


def read_source(folder: Path, key: str) -> pd.DataFrame:
    return pd.read_csv(folder / SOURCE_FILES[key], encoding=SOURCE_ENCODING)


def only_alleys(df: pd.DataFrame) -> pd.DataFrame:
    return df[df["상권_구분_코드"] == ALLEY_TYPE_CODE].copy()


def to_quarter(series: pd.Series) -> pd.Series:
    return series.astype(str)


def make_display_name(row: pd.Series) -> str:
    # 상권명이 랜드마크 형식(예: 연트럴파크(연남동주민센터))이라 행정동을 앞에 붙여 위치를 알 수 있게 함
    return f"{row['행정동_코드_명']} · {row['상권_코드_명']}"


def build_alley(area: pd.DataFrame, rone: pd.DataFrame) -> pd.DataFrame:
    alleys = only_alleys(area)
    transformer = Transformer.from_crs(SOURCE_CRS, TARGET_CRS, always_xy=True)
    lng, lat = transformer.transform(alleys["엑스좌표_값"].values, alleys["와이좌표_값"].values)
    result = pd.DataFrame({
        "code": alleys["상권_코드"].astype(str),
        "name": alleys["상권_코드_명"],
        "display_name": alleys.apply(make_display_name, axis=1),
        "gu_code": alleys["자치구_코드"].astype(str),
        "gu_name": alleys["자치구_코드_명"],
        "dong_code": alleys["행정동_코드"].astype(str),
        "dong_name": alleys["행정동_코드_명"],
        "x_tm": alleys["엑스좌표_값"],
        "y_tm": alleys["와이좌표_값"],
        "lat": lat.round(6),
        "lng": lng.round(6),
        "area_m2": alleys["영역_면적"],
    })
    covered = set(zip(rone["gu_name"], rone["dong_name"]))
    result["has_rone_region"] = [
        (gu, dong) in covered for gu, dong in zip(result["gu_name"], result["dong_name"])
    ]
    return result


def build_population(population: pd.DataFrame) -> pd.DataFrame:
    rows = only_alleys(population)
    result = rows[["상권_코드", "기준_년분기_코드", *POPULATION_COLUMNS]].rename(
        columns={"상권_코드": "alley_code", "기준_년분기_코드": "quarter", **POPULATION_COLUMNS}
    )
    result["alley_code"] = result["alley_code"].astype(str)
    result["quarter"] = to_quarter(result["quarter"])
    return result


def build_category(store: pd.DataFrame) -> pd.DataFrame:
    return (
        store[["서비스_업종_코드", "서비스_업종_코드_명"]]
        .drop_duplicates()
        .rename(columns={"서비스_업종_코드": "code", "서비스_업종_코드_명": "name"})
        .sort_values("code")
    )


def build_store_stat(store: pd.DataFrame) -> pd.DataFrame:
    # 원본 폐업_률은 점포 수가 적을 때 100%를 넘는 값(최대 450%)이 있어 저장하지 않고,
    # 점포 수·개업·폐업 수만 저장한 뒤 비율은 서버에서 계산함
    rows = only_alleys(store)
    result = rows.rename(columns={
        "상권_코드": "alley_code",
        "기준_년분기_코드": "quarter",
        "서비스_업종_코드": "category_code",
        "전체_점포_수": "store_count",
        "프랜차이즈_점포_수": "franchise_count",
        "개업_점포_수": "open_count",
        "폐업_점포_수": "close_count",
    })[["alley_code", "quarter", "category_code", "store_count", "franchise_count", "open_count", "close_count"]]
    result["alley_code"] = result["alley_code"].astype(str)
    result["quarter"] = to_quarter(result["quarter"])
    return result


def build_change(change: pd.DataFrame) -> pd.DataFrame:
    rows = only_alleys(change)
    result = rows.rename(columns={
        "상권_코드": "alley_code",
        "기준_년분기_코드": "quarter",
        "상권_변화_지표": "change_code",
        "상권_변화_지표_명": "change_name",
        "운영_영업_개월_평균": "avg_open_months",
        "폐업_영업_개월_평균": "avg_closed_months",
    })[["alley_code", "quarter", "change_code", "change_name", "avg_open_months", "avg_closed_months"]]
    result["alley_code"] = result["alley_code"].astype(str)
    result["quarter"] = to_quarter(result["quarter"])
    return result


def build_rone_region(rone: pd.DataFrame) -> pd.DataFrame:
    regions = (
        rone[["rone_region_code", "region_name", "group_name"]]
        .drop_duplicates()
        .rename(columns={"rone_region_code": "code", "region_name": "name"})
    )
    seoul = pd.DataFrame([{"code": SEOUL_REGION_CODE, "name": SEOUL_REGION_NAME, "group_name": ""}])
    return pd.concat([seoul, regions]).sort_values("code")


def build_rone_region_dong(rone: pd.DataFrame, area: pd.DataFrame) -> pd.DataFrame:
    # 명동·소공동처럼 골목상권이 없는 행정동도 있어서 전체 영역 파일에서 행정동 코드를 가져옴
    dong_codes = area[["자치구_코드_명", "행정동_코드_명", "행정동_코드"]].drop_duplicates().rename(
        columns={"자치구_코드_명": "gu_name", "행정동_코드_명": "dong_name", "행정동_코드": "dong_code"}
    )
    merged = rone.merge(dong_codes, on=["gu_name", "dong_name"], how="left")
    return merged[["rone_region_code", "dong_code", "dong_name", "confidence"]]


def save(df: pd.DataFrame, out_dir: Path, name: str) -> None:
    df.to_csv(out_dir / f"{name}.csv", index=False, encoding=OUTPUT_ENCODING)
    print(f"{name}: {len(df):,}행")


def main(source_dir: str, out_dir: str) -> None:
    source, out = Path(source_dir), Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    rone = pd.read_csv(RONE_MAPPING_PATH)

    area = read_source(source, "area")
    alley = build_alley(area, rone)
    store = read_source(source, "store")
    tables = {
        "alley": alley,
        "alley_population": build_population(read_source(source, "population")),
        "category": build_category(store),
        "alley_store_stat": build_store_stat(store),
        "alley_change": build_change(read_source(source, "change")),
        "rone_region": build_rone_region(rone),
        "rone_region_dong": build_rone_region_dong(rone, area),
    }
    for name, df in tables.items():
        save(df, out, name)


if __name__ == "__main__":
    source_arg = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_SOURCE_DIR
    output_arg = sys.argv[2] if len(sys.argv) > 2 else DEFAULT_OUTPUT_DIR
    main(source_arg, output_arg)
