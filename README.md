# BlockPick

> 서울시 상권 공공데이터로 골목별 창업 적합도를 계산하고, AI가 추천 이유를 설명해주는 청년 예비 창업자용 웹 서비스

## 소개

처음 창업을 준비하는 청년은 "어느 골목에 가게를 내야 할지" 판단할 근거가 부족합니다.
BlockPick은 업종·예산 등 5가지 조건을 입력받아 서울시 상권 데이터 기반으로 골목별 적합도를 계산하고, 상위 3개 골목을 추천합니다.

### 핵심 흐름

1. **조건 입력**: 5개 질문에 답하기
2. **골목 추천**: 적합도 상위 3곳과 추천 이유
3. **골목 상세**: 지표, 차트, 지도

### 설계 원칙

- 추천 결과를 재현하고 검증할 수 있게 하기 위해 **점수는 서버가 계산하고, LLM은 설명만 생성합니다.**

## 기술 스택

| 영역     | 기술                                              |
| -------- | ------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite 8                      |
| Backend  | Java 21, Spring Boot 4.2, Spring Data JPA, Gradle |
| Database | MySQL 8.4                                         |
| Data     | Python 3.13 (공공데이터 전처리)                   |
| AI       | Spring AI                                         |
| Infra    | Docker, AWS (예정)                                |

## 로컬 실행 방법

### 사전 준비

- Node.js 20.19+ 또는 22.12+
- JDK 21
- Docker Desktop

### 1. 환경 변수

```bash
cp .env.example .env
```

### 2. 데이터베이스 (MySQL)

```bash
docker compose up -d
```

### 3. 백엔드 (http://localhost:8080)

```bash
cd backend
./gradlew bootRun
```

### 4. 프론트엔드 (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

개발 서버는 `/api` 요청을 백엔드(8080)로 프록시합니다.

## 폴더 구조

```
blockpick/
├── frontend/          React + TypeScript (Vite)
│   └── src/
│       ├── pages/       라우트 단위 화면
│       ├── components/  재사용 UI 컴포넌트
│       ├── api/         백엔드 호출
│       ├── styles/      디자인 토큰, 전역 스타일
│       └── types/       API 응답 타입
├── backend/           Spring Boot
│   └── src/main/java/com/blockpick/
│       ├── alley/           골목 정보·지표
│       ├── recommendation/  적합도 계산·추천
│       ├── explanation/     LLM 추천 이유 생성
│       └── global/          공통 설정·예외 처리
├── data/              공공데이터 전처리 (Python)
├── docs/              설계 문서
└── docker-compose.yml 로컬 MySQL
```

## 데이터 출처

## License

[MIT](LICENSE)
