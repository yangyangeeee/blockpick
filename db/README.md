# BlockPick DB 초기 세팅

컨테이너 설정은 루트 `docker-compose.yml` 하나로 관리함. 이 폴더는 초기화 SQL과 CSV만 둠.

## 순서
1. 루트의 `.env.example`을 복사해 `.env`를 만들고 비밀번호를 채움 (`.env`는 커밋 금지)
2. 정제된 CSV 6개를 `db/data/` 폴더에 넣음
3. 루트에서 `docker compose up -d`
   - 볼륨이 비어 있을 때 `db/sql/` 안의 파일을 이름 순서대로 자동 실행함 (스키마 생성 → CSV 적재)
4. 확인 (루트에서, PowerShell은 `<` 대신 `Get-Content db/sql/03_check.sql | docker exec -i …`)
   `docker exec -i blockpick-mysql mysql -uroot -p --default-character-set=utf8mb4 blockpick < db/sql/03_check.sql`

## 다시 넣고 싶을 때
자동 실행은 볼륨이 비어 있을 때 한 번만 돌아감. 처음부터 다시 하려면
루트에서 `docker compose down -v` 후 `docker compose up -d`.
