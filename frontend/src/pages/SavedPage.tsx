import EmptyState from "../components/EmptyState";
import AlleyListItem from "../components/alley/AlleyListItem";
import TopBarMain from "../components/layout/TopBarMain";
import useSavedAlleys from "../hooks/useSavedAlleys";
import { toAlleyDetailPath } from "../routes/paths";
import { formatKoreanDate } from "../utils/format";
import styles from "./SavedPage.module.css";

function SavedPage() {
  const { savedAlleys } = useSavedAlleys();

  return (
    <>
      <TopBarMain />
      <main className={styles.body}>
        {savedAlleys.length > 0 ? (
          <>
            <h1 className={styles.title}>
              저장한 골목{" "}
              <span className={`font-display ${styles.count}`}>
                {savedAlleys.length}
              </span>
            </h1>
            <ul className={styles.list}>
              {savedAlleys.map((alley) => (
                <AlleyListItem
                  key={alley.alleyId}
                  name={alley.name}
                  subtitle={`${formatKoreanDate(alley.savedAt)} 저장`}
                  score={alley.score}
                  photoUrl={alley.photoUrl}
                  to={toAlleyDetailPath(alley.alleyId)}
                />
              ))}
            </ul>
          </>
        ) : (
          <EmptyState
            title="아직 저장한 골목이 없어요"
            description="추천 결과나 골목 상세에서 저장하면 여기에 모여요."
          />
        )}
      </main>
    </>
  );
}

export default SavedPage;
