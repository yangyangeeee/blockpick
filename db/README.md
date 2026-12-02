# BlockPick DB

## 처음 띄우기
1. 레포 맨 위에 `.env`를 만듦 (`.env.example` 참고, 커밋 금지)
2. 레포 맨 위에서 `docker compose up -d`
   - 컨테이너가 처음 뜰 때 `db/sql/`의 파일을 이름 순서대로 실행함 (스키마 생성 → CSV 적재)
3. 확인: `docker exec -it blockpick-mysql mysql -uroot -p --default-character-set=utf8mb4 blockpick -e "SELECT COUNT(*) FROM alley"` → 1090

## 스키마를 바꿨을 때
자동 실행은 볼륨이 비어 있을 때 한 번만 돌아감. 다시 만들려면 레포 맨 위에서
`docker compose down -v` 후 `docker compose up -d` (공공데이터는 2초 안에 다시 적재됨, 서비스 데이터는 지워짐)

## 구조
- `sql/01_schema.sql`: 테이블 18개 (기준 문서: `docs/erd.md`)
- `sql/02_load_data.sql`: `data/`의 CSV 10개 적재
- `sql/03_check.sql`: 행 수 확인
- `data/`: `data/preprocess.py`가 만든 정제 CSV
