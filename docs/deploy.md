# 배포 가이드

프론트는 Vercel, 백엔드와 DB는 AWS EC2 한 대에 올린다.

```
사용자 → blockpick.site (Vercel, React 정적 파일)
           └ /api/* rewrite → api.blockpick.site (EC2: Caddy → Spring Boot → MySQL)
```

- 브라우저는 `blockpick.site`만 보므로 세션 쿠키와 CSRF 토큰이 같은 출처에서 그대로 동작한다
- EC2 안에서는 `deploy/docker-compose.prod.yml`로 MySQL·백엔드·Caddy를 함께 띄운다. Caddy가 `api` 도메인의 HTTPS 인증서를 자동 발급·갱신한다
- 도메인: `blockpick.site` (프론트), `api.blockpick.site` (백엔드). 도메인을 바꾸면 `frontend/vercel.json`의 rewrite 주소도 같이 바꾼다

## 1. 도메인

1. 도메인을 산다 (가비아, Cloudflare, Route 53 등)
2. DNS 설정은 EC2와 Vercel을 만든 뒤 아래 순서대로 추가한다

## 2. EC2

1. **인스턴스 시작**
   - AMI: Ubuntu Server 24.04 LTS
   - 유형: `t3.micro` (프리 티어. 리전에 따라 `t2.micro`)
   - 스토리지: 30GB gp3 (프리 티어 한도)
   - 키 페어 새로 만들고 `.pem` 파일 보관 (git에 올리지 않음)
   - 보안 그룹 인바운드: SSH 22(내 IP만), HTTP 80·HTTPS 443(어디서나)
2. **탄력적 IP**를 할당해 인스턴스에 연결 (재시작해도 주소 고정)
3. **DNS**: `api` A 레코드 → 탄력적 IP

## 3. 서버 준비 (SSH 접속 후)

```bash
ssh -i blockpick.pem ubuntu@<탄력적 IP>

# 메모리 1GB라 빌드·실행 중 부족하지 않게 스왑 2GB 추가
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Docker 설치 (공식 스크립트)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu && exit   # 다시 접속하면 sudo 없이 docker 사용
```

## 4. 코드와 환경 변수

```bash
git clone https://github.com/yangyangeeee/blockpick.git
cd blockpick
cp .env.example .env && chmod 600 .env
nano .env
```

| 변수 | 배포 값 |
|---|---|
| `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD` | 로컬과 다른 새 비밀번호 |
| `LLM_API_KEY`, `RONE_API_KEY`, `TOUR_API_KEY`, `KAKAO_REST_API_KEY` | 로컬과 같은 키 |
| `FRONTEND_URL` | `https://blockpick.site` |
| `API_DOMAIN` | `api.blockpick.site` |
| `BLOCKPICK_CORS_ALLOWEDORIGINS` | `https://blockpick.site,https://www.blockpick.site` |

Vercel이 `blockpick.site`를 `www.blockpick.site`로 넘기므로 브라우저 요청의 출처(Origin)는 www 주소다. `BLOCKPICK_CORS_ALLOWEDORIGINS`에 두 주소를 다 넣지 않으면 로그인·가입 같은 POST 요청이 `Invalid CORS request`(403)로 막힌다.

`DB_HOST`·`DB_PORT`는 compose가 `mysql:3306`으로 덮어쓰므로 신경 쓰지 않아도 된다. `VITE_KAKAO_JS_KEY`는 Vercel에 넣는다.

## 5. 실행

```bash
docker compose -f deploy/docker-compose.prod.yml --env-file .env up -d --build
docker compose -f deploy/docker-compose.prod.yml logs -f backend   # Started BlockpickApplication 확인
curl https://api.blockpick.site/api/health
```

- 첫 실행 때 MySQL이 `db/sql`로 스키마를 만들고 `db/data`의 공공데이터 CSV를 적재한다
- 백엔드가 뜨면 R-ONE 시세 수집 → 골목 순위 계산(약 30초) → 사진 수집을 자동으로 한다
- 빌드는 서버에서 몇 분 걸린다 (스왑 사용)

## 6. Vercel

1. Vercel에서 GitHub 레포를 Import
   - Root Directory: `frontend`
   - Framework: Vite (빌드 명령·출력 폴더는 기본값)
2. 환경 변수: `VITE_KAKAO_JS_KEY` = 카카오 JavaScript 키
3. Deploy → `xxx.vercel.app`에서 동작 확인
4. Settings → Domains에 `blockpick.site` 추가, Vercel이 알려 주는 A·CNAME 레코드를 DNS에 등록

## 7. 카카오 콘솔

앱 → 플랫폼 키 → JavaScript 키의 사이트 도메인에 `https://blockpick.site`(필요하면 `xxx.vercel.app`도) 추가. 빠지면 지도·로드뷰가 뜨지 않는다.

## 8. 확인

- 홈 순위, 추천 생성(AI 설명), 골목 상세 지도·로드뷰, 공간 구하기 중개사무소
- 회원가입 → 새로고침 후 로그인 유지 → 로그아웃
- 폰 브라우저에서 "홈 화면에 추가"로 PWA 설치

## 운영

```bash
# 새 버전 배포
git pull && docker compose -f deploy/docker-compose.prod.yml --env-file .env up -d --build

# DB 백업 (회원·추천 데이터)
docker compose -f deploy/docker-compose.prod.yml exec mysql \
  sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > backup-$(date +%F).sql
```

- 세션은 서버 메모리에 있어서 백엔드를 재배포하면 모두 로그아웃된다
- 로그인 시도 제한의 IP 기준은 `X-Forwarded-For`를 믿는다. `api` 도메인으로 직접 요청하면 바꿔 보낼 수 있어서, 이메일 기준 제한(5회)이 주 방어선이다
- 서버 한 대 기준 설계(세션, 로그인 제한, 중복 요청 락). 늘리려면 세션을 DB나 Redis로 옮긴다
