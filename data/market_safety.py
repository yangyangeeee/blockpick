"""국토안전관리원 전통시장 대장 → 행정안전부 시설 key·좌표 매핑 CSV 생성.

실행 (레포 맨 위에서): python data/market_safety.py
  - 입력: data/raw/소규모취약시설_시설물대장현황.csv (CP949), .env의 DATA_GO_KR_KEY
  - 출력: db/data/market_safety.csv
행정안전부 시설 기본정보 API를 시장마다 한 번씩 호출함 (서울 전통시장 약 100건)
"""
import csv
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE_PATH = ROOT / "data" / "raw" / "소규모취약시설_시설물대장현황.csv"
OUTPUT_PATH = ROOT / "db" / "data" / "market_safety.csv"
ENV_PATH = ROOT / ".env"

SOURCE_ENCODING = "cp949"
SEOUL = "서울특별시"
MARKET_TYPE = "전통시장"
API_URL = "https://apis.data.go.kr/1741000/FcltsSafetyInfoService2025/getFcltsInfoSearch_4"
PAGE_SIZE = 100
REQUEST_INTERVAL_S = 0.2
MAX_RETRIES = 2
TIMEOUT_S = 20
OUTPUT_COLUMNS = ["kalis_fclty_no", "market_name", "mois_fclty_cd", "lat", "lng", "address", "matched"]
PARENTHESES = re.compile(r"\(.*?\)")
COORDINATE_DECIMALS = 7  # DB 컬럼 DECIMAL(10,7)


def read_api_key() -> str:
    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        if line.startswith("DATA_GO_KR_KEY="):
            key = line.split("=", 1)[1].strip()
            if key:
                return key
    sys.exit("DATA_GO_KR_KEY가 .env에 없음")


def read_seoul_markets() -> list[dict]:
    with SOURCE_PATH.open(encoding=SOURCE_ENCODING, newline="") as file:
        return [row for row in csv.DictReader(file)
                if row["광역시도"] == SEOUL and row["시설구분"] == MARKET_TYPE]


def clean_name(name: str) -> str:
    """'금남시장(아케이드)' → '금남시장'"""
    return PARENTHESES.sub("", name).strip()


def compact(name: str) -> str:
    return name.replace(" ", "")


def fetch_facilities(api_key: str, name: str) -> list[dict]:
    query = urllib.parse.urlencode({"resultType": "json", "pageNo": 1, "numOfRows": PAGE_SIZE, "fclts_nm": name})
    url = f"{API_URL}?serviceKey={urllib.parse.quote(api_key, safe='')}&{query}"
    for attempt in range(MAX_RETRIES + 1):
        try:
            with urllib.request.urlopen(url, timeout=TIMEOUT_S) as response:
                return parse_items(json.load(response))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
            if attempt == MAX_RETRIES:
                raise
            time.sleep(REQUEST_INTERVAL_S * (attempt + 2))
    return []


def parse_items(body: dict) -> list[dict]:
    """item이 없거나, 객체 하나이거나, 배열인 경우를 모두 목록으로"""
    item = body.get("response", {}).get("body", {}).get("item")
    if item is None:
        return []
    return [item] if isinstance(item, dict) else item


def pick_market(candidates: list[dict], name: str, district: str) -> dict | None:
    """같은 이름의 서울 전통시장이 하나면 그것, 이름이 다르면 같은 구의 유일한 후보만 인정"""
    markets = [item for item in candidates
               if item.get("seCd") == MARKET_TYPE and SEOUL[:2] in (item.get("lnmadr") or "")]
    exact = [item for item in markets if compact(item.get("fcltyNm", "")) == compact(name)]
    if len(exact) == 1:
        return exact[0]
    if not exact and len(markets) == 1 and district in (markets[0].get("lnmadr") or ""):
        return markets[0]
    return None


def to_row(market: dict, found: dict | None) -> dict:
    row = {"kalis_fclty_no": market["시설물번호"], "market_name": clean_name(market["시설물명"]),
           "mois_fclty_cd": "", "lat": "", "lng": "", "address": "", "matched": "False"}
    # 좌표가 비어 있으면 거리 계산을 할 수 없어 못 찾은 것으로 둠
    if found and found.get("latitude") and found.get("longitude"):
        row.update(mois_fclty_cd=found["fcltyCd"],
                   lat=round(float(found["latitude"]), COORDINATE_DECIMALS),
                   lng=round(float(found["longitude"]), COORDINATE_DECIMALS),
                   address=found.get("lnmadr") or "", matched="True")
    return row


def merge_duplicates(rows: list[dict]) -> tuple[list[dict], int]:
    """대장에는 한 시장이 건물별로 여러 줄(아케이드·상가건물)이라, 같은 시설 key는 첫 줄만 남김"""
    seen: set[str] = set()
    merged = []
    for row in rows:
        code = row["mois_fclty_cd"]
        if code in seen:
            continue
        if code:
            seen.add(code)
        merged.append(row)
    return merged, len(rows) - len(merged)


def save(rows: list[dict]) -> None:
    with OUTPUT_PATH.open("w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=OUTPUT_COLUMNS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def main() -> None:
    api_key = read_api_key()
    markets = read_seoul_markets()
    rows = []
    for market in markets:
        name = clean_name(market["시설물명"])
        found = pick_market(fetch_facilities(api_key, name), name, market["시군구"])
        rows.append(to_row(market, found))
        time.sleep(REQUEST_INTERVAL_S)

    rows, duplicates = merge_duplicates(rows)
    save(rows)
    matched = sum(row["matched"] == "True" for row in rows)
    print(f"서울 전통시장 {len(markets)}건 → 중복 시설 {duplicates}건 병합, {len(rows)}건 저장")
    print(f"matched {matched}건 / 못 찾음 {len(rows) - matched}건 → {OUTPUT_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
