import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import Button from "../../components/Button";
import EmptyPanel from "../../components/EmptyPanel";
import Label from "../../components/Label";
import NetworkError from "../../components/NetworkError";
import Skeleton from "../../components/Skeleton";
import StatusLayout from "../../components/StatusLayout";
import TopBarBack from "../../components/layout/TopBarBack";
import AgentList from "../../components/space/AgentList";
import BudgetCard from "../../components/space/BudgetCard";
import InquirySheet from "../../components/space/InquirySheet";
import RentStatsCard from "../../components/space/RentStatsCard";
import useAuth from "../../hooks/useAuth";
import useNearbyAgents from "../../hooks/useNearbyAgents";
import useSpaceOverview from "../../hooks/useSpaceOverview";
import { ROUTE_PATHS } from "../../routes/paths";
import { readLastConditions } from "../../storage/lastConditions";
import styles from "./SpacePage.module.css";

function SpaceSkeleton() {
  return (
    <div className={styles.skeleton} role="status">
      <span className="sr-only">임대 시세를 불러오는 중이에요</span>
      <Skeleton width={120} height={22} />
      <Skeleton width={200} height={28} />
      <Skeleton width={150} height={16} />
      <Skeleton width="100%" height={118} className={styles.skeletonCard} />
      <Skeleton width="100%" height={108} />
    </div>
  );
}

function SpacePage() {
  const { alleyId = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conditions] = useState(() => readLastConditions(user?.id ?? null));
  const { state, retry } = useSpaceOverview(
    alleyId,
    conditions?.budget ?? null,
    conditions?.category ?? null,
  );
  const agents = useNearbyAgents(alleyId);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const goToSurvey = () => navigate(ROUTE_PATHS.survey);

  if (state.status === "error") {
    return (
      <>
        <TopBarBack title="공간 구하기" />
        <main className={styles.status}>
          {state.offline ? (
            <NetworkError onRetry={retry} />
          ) : (
            <StatusLayout
              actions={
                <Button arrow onClick={() => navigate(ROUTE_PATHS.space)}>
                  다른 골목 고르기
                </Button>
              }
            >
              <EmptyPanel
                eyebrow="NOT FOUND"
                title="골목 정보를 찾을 수 없어요"
                description={
                  "주소가 바뀌었거나\n이번 분기 데이터에서 빠진 골목이에요"
                }
              />
            </StatusLayout>
          )}
        </main>
      </>
    );
  }

  return (
    <>
      <TopBarBack title="공간 구하기" />
      <div className={styles.page}>
        <main className={styles.body} aria-busy={state.status === "loading"}>
          {state.status === "loading" ? (
            <SpaceSkeleton />
          ) : (
            <>
              <header className={styles.header}>
                <Label>
                  SPACE · {state.overview.districtNameEn.toUpperCase()}
                </Label>
                <h1 className={styles.name}>{state.overview.alleyName}</h1>
                <p className={styles.radius}>
                  골목 중심 반경 {state.overview.radiusMeters}m 기준
                </p>
              </header>

              <RentStatsCard stats={state.overview.rentStats} />
              <BudgetCard
                estimate={state.overview.budgetEstimate}
                rentPerSqm={state.overview.rentStats.rentPerSqm}
                onEnterConditions={goToSurvey}
              />
              <AgentList
                state={agents.state}
                alleyName={state.overview.alleyName}
                onRetry={agents.retry}
              />

              {conditions && (
                <InquirySheet
                  open={isSheetOpen}
                  onClose={() => setIsSheetOpen(false)}
                  alleyId={alleyId}
                  alleyName={state.overview.alleyName}
                  answers={conditions}
                  estimate={state.overview.budgetEstimate}
                  agents={
                    agents.state.status === "success" ? agents.state.agents : []
                  }
                />
              )}
            </>
          )}
        </main>

        <div className={styles.ctaBar}>
          {conditions ? (
            <Button
              arrow
              disabled={state.status !== "success"}
              onClick={() => setIsSheetOpen(true)}
            >
              문의 메시지 만들기
            </Button>
          ) : (
            <Button arrow onClick={goToSurvey}>
              조건 입력하고 메시지 만들기
            </Button>
          )}
        </div>
      </div>
    </>
  );
}

export default SpacePage;
