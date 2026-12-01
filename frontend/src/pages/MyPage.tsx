import { useState } from "react";
import { Link, useNavigate } from "react-router";
import Toast from "../components/Toast";
import AlleyListItem from "../components/alley/AlleyListItem";
import TopBarMain from "../components/layout/TopBarMain";
import MyConditions from "../components/my/MyConditions";
import MyStats from "../components/my/MyStats";
import ProfileHeader from "../components/my/ProfileHeader";
import useAuth from "../hooks/useAuth";
import useMyProfile from "../hooks/useMyProfile";
import useSavedAlleys from "../hooks/useSavedAlleys";
import useTimedNotice from "../hooks/useTimedNotice";
import { ROUTE_PATHS, toAlleyDetailPath } from "../routes/paths";
import { readLastConditions } from "../storage/lastConditions";
import { getInitials } from "../utils/authValidation";
import { formatKoreanDate } from "../utils/format";
import { getCategoryShortLabel } from "../utils/survey";
import styles from "./MyPage.module.css";

const SAVED_PREVIEW_COUNT = 3;
const SETTINGS_NOTICE = "설정은 곧 열려요";

function MyPage() {
  const navigate = useNavigate();
  const { user, logOut } = useAuth();
  const profileState = useMyProfile();
  const { savedAlleys } = useSavedAlleys();
  const [conditions] = useState(readLastConditions);
  const [notice, showNotice] = useTimedNotice();

  const categoryLabel = getCategoryShortLabel(conditions?.category ?? null);
  const nickname = user?.nickname ?? "";

  const handleLogOut = () =>
    logOut(() => navigate(ROUTE_PATHS.home, { replace: true }));

  return (
    <>
      <TopBarMain />
      <main className={styles.body}>
        {profileState.status === "success" && (
          <>
            <ProfileHeader
              initials={getInitials(nickname)}
              nickname={nickname}
              subtitle={[profileState.profile.stage, categoryLabel]
                .filter(Boolean)
                .join(" · ")}
              onSettingsClick={() => showNotice(SETTINGS_NOTICE)}
            />
            <div className={styles.stats}>
              <MyStats
                stats={[
                  { label: "저장한 골목", value: savedAlleys.length },
                  {
                    label: "추천 받은 횟수",
                    value: profileState.profile.recommendationCount,
                  },
                  {
                    label: "공간 문의",
                    value: profileState.profile.inquiryCount,
                  },
                ]}
              />
            </div>
          </>
        )}

        <div className={styles.section}>
          <MyConditions conditions={conditions} />
        </div>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>저장한 골목</h2>
            {savedAlleys.length > 0 && (
              <Link className={styles.viewAll} to={ROUTE_PATHS.saved}>
                전체 보기
              </Link>
            )}
          </div>
          {savedAlleys.length > 0 ? (
            <ul className={styles.savedList}>
              {savedAlleys.slice(0, SAVED_PREVIEW_COUNT).map((alley) => (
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
          ) : (
            <p className={styles.empty}>
              아직 저장한 골목이 없어요. 추천 결과나 골목 상세에서 저장해
              보세요.
            </p>
          )}
        </section>

        <button type="button" className={styles.logout} onClick={handleLogOut}>
          로그아웃
        </button>
      </main>
      <Toast message={notice} />
    </>
  );
}

export default MyPage;
