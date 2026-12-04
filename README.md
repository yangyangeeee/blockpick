# BlockPick

> 서울시 상권 공공데이터로 골목별 창업 적합도를 계산하고, AI가 추천 이유를 설명해 주는 청년 예비 창업자용 웹 서비스

**서비스**: https://blockpick.site
**API 문서**: https://api.blockpick.site/swagger-ui.html

## 소개

처음 창업을 준비하는 청년은 "어느 골목에 가게를 내야 할지" 판단할 근거가 부족합니다.
BlockPick은 업종·예산·지역·운영 형태·중요 요소 5가지 조건을 받아 서울 골목상권 1,090곳의 적합도를 계산하고, 고른 지역에서 상위 3곳과 그 이유를 보여 줍니다.

### 주요 기능

| 기능        | 내용                                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------- |
| 골목 추천   | 5개 질문 → 적합도 상위 3곳, AI가 쓴 추천 이유·확인할 점, 유동인구·경쟁 점포·예상 월세          |
| 골목 상세   | 요일별 유동인구 차트, 피크 시간, 실제 지도(상권 범위)와 카카오 로드뷰, 골목 거리 사진          |
| 순위·검색   | 분기마다 계산하는 "뜨는 골목" 순위(업종·자치구별, 순위 변동), 골목 이름·동네 검색              |
| 공간 구하기 | 상권 1층 공실률·㎡당 임대료, 내 예산으로 얻을 수 있는 면적, 주변 중개사무소, AI 문의 문자 초안 |
| 회원        | 가입·로그인, 저장한 골목(점수 변동 ▲▼), 추천 기록, 로그인 전에 받은 추천 가져오기              |
| 앱 설치     | PWA: 홈 화면에 설치해 앱처럼 실행, 오프라인일 때 화면 유지                                     |

## 아키텍처

![BlockPick 아키텍처](docs/architecture-simple.png)

- 프론트(Vercel)는 `/api` 요청을 AWS 백엔드로 프록시해서, 브라우저 입장에서 같은 출처로 세션 쿠키와 CSRF 토큰을 씁니다.
- 백엔드는 AWS EC2 한 대에서 Docker Compose로 Spring Boot·MySQL·Caddy(자동 HTTPS)를 함께 띄웁니다. 점수 계산·조회·회원 API와 월·일 배치(R-ONE 시세, 골목 순위, TourAPI 사진)를 Spring Boot 한 애플리케이션이 맡습니다.
- Claude는 서버가 계산한 숫자를 문장으로 바꿀 때만 부릅니다.

## ERD

![BlockPick ERD](docs/erd.png)

테이블 18개. 컬럼 설명, 관계, 설계 결정은 [`docs/erd.md`](docs/erd.md)에 있습니다.

## 설계에서 신경 쓴 점

- **점수는 서버가 계산하고, LLM은 설명만 씁니다.** 추천 결과를 재현하고 검증할 수 있게 하려는 원칙입니다. 서버가 점수 근거(`score_detail`)를 "하루 평균 유동인구 약 1.3만 명, 서울 상위 22%" 같은 사실 문장으로 바꿔 넘기고, Claude는 그 문장에 있는 숫자만 인용합니다.
- **적합도 점수**: 7개 지표(유동인구·경쟁도·안정성·성장성·젊은 개성·임대료·역 접근성)를 서울 전체 백분위로 바꾸고, 사용자가 고른 중요 요소와 운영 형태로 가중치를 조정한 가중 평균에서 예산 초과 감점을 뺍니다. 점포가 적은 골목의 폐업률은 서울 평균 쪽으로 당겨 우연한 0%를 걸러 냅니다. 규칙 전체: [`docs/api.md`](docs/api.md#점수-계산-규칙)
- **같은 조건은 다시 계산하지 않습니다.** 조건 해시(점수 버전 + 정렬한 조건)로 기존 결과를 찾아 재사용하고, 다른 사람의 결과는 내 기록으로 복사해서 LLM을 다시 부르지 않습니다. 같은 조건이 동시에 들어와도 한 건만 만들도록 키별 락을 씁니다.
- **외부 API는 배치로 미리 받아 둡니다.** R-ONE 임대 시세(매월), 골목 순위(매월), TourAPI 거리 사진(매일, 하루 호출 한도 안에서 이어 받기)을 DB에 저장해서 요청마다 외부를 부르지 않습니다. 실패해도 서버는 뜨고 로그만 남깁니다.
- **로그인은 세션 + HttpOnly 쿠키**로 유지하고, 쿠키를 쓰는 만큼 CSRF 토큰을 검증합니다. 비밀번호는 BCrypt, 재설정 링크는 해시만 저장하는 일회용 토큰, 로그인 실패가 반복되면 잠시 막습니다.
- **공공데이터를 그대로 믿지 않습니다.** 100%를 넘는 원본 폐업률은 버리고 개수로 다시 계산하고, 상권 영역 변경 같은 이상치(성장률 100% 초과)는 화면 문장에서 뺍니다. 사진은 공공누리 조건에 맞춰 원본 그대로 쓰고 출처를 표시합니다.

## 기술 스택

| 영역     | 기술                                                                                          |
| -------- | --------------------------------------------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite 8, React Router, CSS Modules, Kakao Maps JavaScript SDK, PWA       |
| Backend  | Java 21, Spring Boot 4.2, Spring Data JPA, Spring Security, Gradle, springdoc(Swagger)        |
| Database | MySQL 8.4 (Docker)                                                                            |
| AI       | Claude (`claude-opus-5-5`, Anthropic 공식 Java SDK): 추천 이유·확인할 점, 문의 문자 초안      |
| 외부 API | 한국부동산원 R-ONE, 한국관광공사 TourAPI, 카카오 로컬 API                                     |
| Data     | Python 3.13 (공공데이터 전처리)                                                               |
| Test     | JUnit 5, MockMvc (백엔드 테스트 84개: 점수 규칙, 외부 API 파싱, 가입·로그인·재설정 통합 흐름) |
| Infra    | Vercel(프론트), AWS EC2 + Docker Compose(백엔드·MySQL), Caddy(자동 HTTPS), 가비아 DNS         |

## 로컬 실행 방법

### 사전 준비

- Node.js 20.19+ 또는 22.12+
- JDK 21
- Docker Desktop

### 1. 환경 변수

```bash
cp .env.example .env
```

`.env`에 DB 비밀번호를 정하고, 쓸 기능의 키를 넣습니다. 키가 없어도 서버는 뜨고 그 기능만 빠집니다.

| 변수                                 | 발급처                                                                | 없으면                                   |
| ------------------------------------ | --------------------------------------------------------------------- | ---------------------------------------- |
| `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD` | 직접 정함                                                             | 필수                                     |
| `LLM_API_KEY`                        | Claude Console                                                        | 추천 이유·문의 문자가 기본 문장으로 나옴 |
| `RONE_API_KEY`                       | 한국부동산원 R-ONE 오픈 API                                           | 임대료·공실률이 비어 있음                |
| `TOUR_API_KEY`                       | 공공데이터포털 "한국관광공사\_국문 관광정보 서비스\_GW"               | 골목 사진 대신 기본 이미지               |
| `VITE_KAKAO_JS_KEY`                  | Kakao Developers (JavaScript 키, `http://localhost:5173` 도메인 등록) | 위치 지도가 그림으로, 로드뷰 숨김        |
| `KAKAO_REST_API_KEY`                 | Kakao Developers (같은 앱의 REST API 키)                              | 주변 중개사무소를 불러오지 못함          |

로컬 MySQL이 3306을 쓰고 있을 수 있어 Docker MySQL은 `DB_PORT`(기본 3307)로 엽니다.

### 2. 데이터베이스

```bash
docker compose up -d
```

처음 뜰 때 `db/sql/`이 스키마를 만들고 `db/data/`의 정제 CSV(골목 1,090곳, 2021~2026 분기 데이터)를 적재합니다. 스키마를 바꿨다면 `docker compose down -v` 후 다시 올립니다 (회원·추천 데이터는 지워짐). 자세한 내용: [`db/README.md`](db/README.md)

### 3. 백엔드 (http://localhost:8080)

```bash
cd backend
./gradlew bootRun
```

- 처음 켜면 R-ONE 시세 수집 → 골목 순위 계산(약 30초) → 사진 수집(별도 스레드) 순으로 비어 있는 데이터를 채웁니다.
- API 문서(Swagger): http://localhost:8080/swagger-ui.html
- 테스트: `./gradlew test` (MySQL이 떠 있어야 함)

### 4. 프론트엔드 (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

개발 서버는 `/api` 요청을 백엔드(8080)로 프록시하고, 루트 `.env`의 `VITE_` 변수만 브라우저에 노출합니다.

## 배포

```
사용자 → blockpick.site (Vercel)
           └ /api/* rewrite → api.blockpick.site (EC2: Caddy → Spring Boot → MySQL)
```

- 브라우저는 `blockpick.site` 하나만 보므로 세션 쿠키(Secure, HttpOnly)와 CSRF 토큰이 같은 출처에서 동작합니다.
- 운영 설정은 `prod` 프로필(`application-prod.yml`)로 분리했습니다: HTTPS 전용 쿠키, 프록시 뒤 실제 주소 인식, 운영 도메인.
- 서버 준비부터 Vercel 연결, 카카오 도메인 등록까지 순서: [`docs/deploy.md`](docs/deploy.md)

```bash
# EC2에서 새 버전 배포
git pull && docker compose -f deploy/docker-compose.prod.yml --env-file .env up -d --build
```

## 폴더 구조

```
blockpick-2026/
├── frontend/src/
│   ├── pages/          라우트 단위 화면
│   ├── components/     재사용 UI 컴포넌트
│   ├── api/            백엔드 호출 (CSRF 헤더 포함)
│   ├── contexts/       로그인 상태·저장 목록 공유
│   ├── hooks/ · storage/ · utils/
│   ├── styles/         디자인 토큰, 전역 스타일
│   └── types/          API 응답 타입
├── backend/src/main/java/com/blockpick/
│   ├── alley/            골목 정보·분기 데이터
│   ├── recommendation/   적합도 계산·추천·추천 기록
│   ├── explanation/      Claude 호출 (추천 이유, 문의 문자)
│   ├── trend/            골목 순위 배치·순위·검색
│   ├── rent/             R-ONE 임대 시세 수집
│   ├── photo/            TourAPI 골목 사진 수집
│   ├── space/            공간 구하기 (시세, 카카오 로컬, 문의 문자)
│   ├── user/ · saved/    회원·인증, 저장한 골목
│   └── global/           보안(세션·CSRF), 예외 처리, 공통 설정
├── backend/src/main/resources/prompts/   LLM 시스템 프롬프트
├── data/               공공데이터 전처리 (Python, 원본은 data/raw/ · git 제외)
├── db/                 스키마·적재 SQL, 정제 CSV
├── deploy/             운영 Docker Compose(MySQL·백엔드·Caddy), Caddyfile
├── docs/               API 명세, ERD, 배포 가이드, 아키텍처 그림
└── docker-compose.yml  로컬 MySQL
```

## 문서

- [API 명세](docs/api.md): 엔드포인트, 요청·응답, 에러, 점수 계산 규칙, 로그인·CSRF 규칙
- [ERD](docs/erd.md): 테이블 18개, 관계, 설계 결정
- [배포 가이드](docs/deploy.md): EC2·Vercel 배포 순서, 운영 명령, 주의할 점

## 데이터 출처

| 데이터                                                        | 출처                                              | 쓰는 곳                            |
| ------------------------------------------------------------- | ------------------------------------------------- | ---------------------------------- |
| 상권 영역·길단위인구·점포·상권변화지표·집객시설               | 서울 열린데이터광장 "서울시 상권분석서비스"       | 골목 정보, 적합도 지표, 순위       |
| 역사마스터 정보                                               | 서울 열린데이터광장                               | 가장 가까운 지하철역(접근성)       |
| 상업용부동산 임대동향 (소규모 상가 임대료·공실률, 1층 공실률) | 한국부동산원 R-ONE                                | 예상 월세, 공간 구하기 시세        |
| 국문 관광정보 (위치기반 조회)                                 | 한국관광공사 TourAPI (공공누리, 사진은 출처 표시) | 골목 거리 사진                     |
| 지도·로드뷰·장소 검색                                         | 카카오 지도 API, 카카오 로컬 API                  | 위치 지도, 로드뷰, 주변 중개사무소 |

## License

[MIT](LICENSE)
