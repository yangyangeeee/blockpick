import { useState } from "react";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import EmptyPanel from "../components/EmptyPanel";
import DropdownCompact from "../components/form/DropdownCompact";
import TopBarMain from "../components/layout/TopBarMain";
import SavedAlleyItem from "../components/saved/SavedAlleyItem";
import { SAVED_SORT_OPTIONS } from "../constants/saved";
import type { SavedSort } from "../constants/saved";
import useAuth from "../hooks/useAuth";
import useSavedAlleys from "../hooks/useSavedAlleys";
import useSavedScoreChanges from "../hooks/useSavedScoreChanges";
import { ROUTE_PATHS, toLoginPath } from "../routes/paths";
import type { SavedAlley } from "../types/alley";
import styles from "./SavedPage.module.css";

function sortSavedAlleys(
  alleys: SavedAlley[],
  sort: SavedSort,
  changes: Record<string, number>,
): SavedAlley[] {
  if (sort === "recent") return alleys;
  const currentScore = (alley: SavedAlley) =>
    alley.score + (changes[alley.alleyId] ?? 0);
  return [...alleys].sort((a, b) => currentScore(b) - currentScore(a));
}

function SavedPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { savedAlleys, toggleSaved } = useSavedAlleys();
  const changes = useSavedScoreChanges(savedAlleys.map((a) => a.alleyId));
  const [sort, setSort] = useState<SavedSort>("recent");

  const renderBody = () => {
    if (!user) {
      return (
        <EmptyPanel
          title="로그인하면 골목을 저장할 수 있어요"
          description={"저장한 골목은 점수가 바뀔 때\n알림으로 알려드려요"}
        >
          <Button
            arrow
            onClick={() => navigate(toLoginPath(ROUTE_PATHS.saved))}
          >
            로그인
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(ROUTE_PATHS.signup)}
          >
            회원가입
          </Button>
        </EmptyPanel>
      );
    }

    if (savedAlleys.length === 0) {
      return (
        <EmptyPanel
          title="아직 저장한 골목이 없어요"
          description={
            "추천 결과나 골목 상세에서\n마음에 드는 골목을 저장해 보세요"
          }
        >
          <Button arrow onClick={() => navigate(ROUTE_PATHS.survey)}>
            골목 추천 받기
          </Button>
        </EmptyPanel>
      );
    }

    return (
      <>
        <div className={styles.toolbar}>
          <p className={styles.caption}>점수는 내 창업 조건 기준이에요</p>
          <DropdownCompact
            label="정렬"
            value={sort}
            options={SAVED_SORT_OPTIONS}
            onChange={setSort}
          />
        </div>
        <ul className={styles.list}>
          {sortSavedAlleys(savedAlleys, sort, changes).map((alley) => (
            <SavedAlleyItem
              key={alley.alleyId}
              alley={alley}
              scoreChange={changes[alley.alleyId] ?? 0}
              onUnsave={() => toggleSaved(alley)}
            />
          ))}
        </ul>
        <p className={styles.footnote}>
          점수가 바뀐 골목은 ▲▼로 표시돼요. 저장한 날 이후 새 데이터가 들어오면
          다시 계산해요.
        </p>
      </>
    );
  };

  return (
    <>
      <TopBarMain />
      <main className={styles.body}>
        <h1 className={styles.title}>
          저장한 골목
          {user && (
            <span className={`font-display ${styles.count}`}>
              {savedAlleys.length}
            </span>
          )}
        </h1>
        {renderBody()}
      </main>
    </>
  );
}

export default SavedPage;
