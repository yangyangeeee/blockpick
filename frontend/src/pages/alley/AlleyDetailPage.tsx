import { useCallback, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import Button from "../../components/Button";
import EmptyPanel from "../../components/EmptyPanel";
import Label from "../../components/Label";
import Score from "../../components/Score";
import StatusLayout from "../../components/StatusLayout";
import Tag from "../../components/Tag";
import AlleyDetailSkeleton from "../../components/alley/AlleyDetailSkeleton";
import AlleyLocationMap from "../../components/alley/AlleyLocationMap";
import AlleyMetricGrid from "../../components/alley/AlleyMetricGrid";
import type { AlleyMetric } from "../../components/alley/AlleyMetricGrid";
import FootTrafficChart from "../../components/alley/FootTrafficChart";
import AlleyPhoto from "../../components/alley/AlleyPhoto";
import AlleyRoadview from "../../components/alley/AlleyRoadview";
import AlleySafetySection from "../../components/alley/safety/AlleySafetySection";
import { SAFETY_SAMPLE } from "../../constants/safetySample";
import TopBarBack from "../../components/layout/TopBarBack";
import useAlleyReport from "../../hooks/useAlleyReport";
import type { AlleyDetail } from "../../types/alley";
import type { AlleyReport } from "../../hooks/useAlleyReport";
import useSavedAlleys from "../../hooks/useSavedAlleys";
import type { SaveTarget } from "../../hooks/useSavedAlleys";
import {
  RECOMMENDATION_PARAM,
  ROUTE_PATHS,
  toSpacePath,
} from "../../routes/paths";
import { getWeekdayAverage, getWeekendAverage } from "../../utils/alley";
import { formatPeopleParts, formatRank } from "../../utils/format";
import { getKakaoJsKey } from "../../utils/kakaoMaps";
import { getCompetitorLabel } from "../../utils/survey";
import styles from "./AlleyDetailPage.module.css";

function toSaveTarget({ detail, pick }: AlleyReport): SaveTarget {
  return {
    alleyId: detail.alleyId,
    name: detail.name,
    address: detail.address,
    score: pick?.score ?? detail.weeklyScore,
    scoreBasis: pick ? "conditions" : "weekly",
    photoUrl: detail.photoUrl,
  };
}

function buildFootTrafficMetrics({ dailyFootTraffic }: AlleyDetail) {
  if (dailyFootTraffic.length === 0) return [];
  return [
    {
      label: "주말 유동인구",
      ...formatPeopleParts(getWeekendAverage(dailyFootTraffic)),
    },
    {
      label: "주중 유동인구",
      ...formatPeopleParts(getWeekdayAverage(dailyFootTraffic)),
    },
  ];
}

function buildMetrics({ detail, category }: AlleyReport): AlleyMetric[] {
  const { peakHours, competitorCount } = detail;
  return [
    ...buildFootTrafficMetrics(detail),
    ...(peakHours
      ? [
          {
            label: "피크 시간",
            value: `${peakHours.start}–${peakHours.end}`,
            unit: "시",
          },
        ]
      : []),
    ...(competitorCount !== null
      ? [
          {
            label: getCompetitorLabel(category),
            value: String(competitorCount),
            unit: "곳",
          },
        ]
      : []),
  ];
}

interface AlleyReportViewProps {
  report: AlleyReport;
  saved: boolean;
  onToggleSave: () => void;
}

function AlleyReportView({
  report,
  saved,
  onToggleSave,
}: AlleyReportViewProps) {
  const navigate = useNavigate();
  const { detail, pick } = report;
  const score = pick?.score ?? detail.weeklyScore;
  const description = pick?.reason ?? detail.description;
  const metrics = buildMetrics(report);
  const kakaoKey = getKakaoJsKey();
  const [roadviewFailedId, setRoadviewFailedId] = useState<string | null>(null);
  const hideRoadview = useCallback(
    () => setRoadviewFailedId(detail.alleyId),
    [detail.alleyId],
  );
  const showRoadview =
    kakaoKey !== null &&
    detail.lat !== undefined &&
    detail.lng !== undefined &&
    roadviewFailedId !== detail.alleyId;

  return (
    <>
      <AlleyPhoto
        photoUrl={detail.photoUrl}
        alt={detail.name}
        size="hero"
        credit={detail.photoCredit}
      >
        {pick && (
          <Label className={styles.rankLabel}>NO.{formatRank(pick.rank)}</Label>
        )}
      </AlleyPhoto>

      <div className={styles.body}>
        <header>
          <p className={`font-display ${styles.eyebrow}`}>
            ALLEY REPORT · {detail.districtNameEn.toUpperCase()}
          </p>
          <div className={styles.heading}>
            <h1 className={styles.name}>{detail.name}</h1>
            {score !== null && <Score value={score} />}
          </div>
          {description && <p className={styles.description}>{description}</p>}
          {pick?.caution && (
            <p className={styles.caution}>
              <span className={styles.cautionLabel}>확인할 점</span>
              {pick.caution}
            </p>
          )}
        </header>

        {metrics.length > 0 && (
          <section className={styles.metrics} aria-label="핵심 지표">
            <AlleyMetricGrid metrics={metrics} />
          </section>
        )}

        {detail.dailyFootTraffic.length > 0 && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>요일별 유동인구</h2>
              <p className={`font-display ${styles.period}`}>
                {detail.footTrafficPeriod}
              </p>
            </div>
            <FootTrafficChart daily={detail.dailyFootTraffic} />
          </section>
        )}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>위치</h2>
            <p className={styles.radius}>
              <span className="sr-only">{detail.address} </span>
              {detail.areaM2 !== null &&
                `면적 ${detail.areaM2.toLocaleString("ko-KR")}㎡`}
            </p>
          </div>
          <AlleyLocationMap
            appKey={kakaoKey}
            lat={detail.lat}
            lng={detail.lng}
            areaM2={detail.areaM2}
          />
        </section>

        {showRoadview && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>거리 모습</h2>
              <p className={styles.radius}>드래그해서 둘러보기</p>
            </div>
            <AlleyRoadview
              appKey={kakaoKey}
              lat={detail.lat!}
              lng={detail.lng!}
              label={detail.name}
              onUnavailable={hideRoadview}
            />
          </section>
        )}

        {detail.keywords && detail.keywords.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>동네 키워드</h2>
            <ul className={styles.keywords}>
              {detail.keywords.map((keyword) => (
                <li key={keyword}>
                  <Tag>{keyword}</Tag>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 백엔드 연동 전까지 임시 데이터로 대체 */}
        <AlleySafetySection safety={detail.safety ?? SAFETY_SAMPLE} />

        {saved ? (
          <Button
            variant="secondary"
            className={styles.saveMain}
            onClick={onToggleSave}
          >
            저장 취소하기
          </Button>
        ) : (
          <Button arrow className={styles.saveMain} onClick={onToggleSave}>
            이 골목 저장하기
          </Button>
        )}
        <Button
          variant="secondary"
          arrow
          className={styles.spaceLink}
          onClick={() => navigate(toSpacePath(detail.alleyId))}
        >
          이 골목에서 공간 구하기
        </Button>
      </div>
    </>
  );
}

function AlleyNotFound() {
  const navigate = useNavigate();

  return (
    <StatusLayout
      className={styles.status}
      actions={
        <>
          <Button arrow onClick={() => navigate(ROUTE_PATHS.home)}>
            홈으로
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(ROUTE_PATHS.search)}
          >
            골목 검색하기
          </Button>
        </>
      }
    >
      <EmptyPanel
        eyebrow="NOT FOUND"
        title="골목 정보를 찾을 수 없어요"
        description={"주소가 바뀌었거나\n이번 분기 데이터에서 빠진 골목이에요"}
      />
    </StatusLayout>
  );
}

function AlleyDetailPage() {
  const { alleyId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const state = useAlleyReport(alleyId, searchParams.get(RECOMMENDATION_PARAM));
  const { isSaved, toggleSaved } = useSavedAlleys();

  const renderSaveButton = (report: AlleyReport) => {
    const saved = isSaved(report.detail.alleyId);
    const handleClick = () => {
      toggleSaved(toSaveTarget(report));
    };
    return (
      <button
        type="button"
        className={`${styles.saveButton} ${saved ? styles.saved : ""}`}
        aria-pressed={saved}
        onClick={handleClick}
      >
        {saved ? "SAVED" : "SAVE"}
      </button>
    );
  };

  return (
    <>
      <TopBarBack
        right={
          state.status === "success"
            ? renderSaveButton(state.report)
            : undefined
        }
      />
      <main aria-busy={state.status === "loading"}>
        {state.status === "loading" && <AlleyDetailSkeleton />}
        {state.status === "error" && <AlleyNotFound />}
        {state.status === "success" && (
          <AlleyReportView
            report={state.report}
            saved={isSaved(state.report.detail.alleyId)}
            onToggleSave={() => toggleSaved(toSaveTarget(state.report))}
          />
        )}
      </main>
    </>
  );
}

export default AlleyDetailPage;
