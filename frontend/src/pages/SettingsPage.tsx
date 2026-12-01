import { useState } from "react";
import { useNavigate } from "react-router";
import { deleteMyAccount, deleteRecommendationHistory } from "../api/me";
import BottomSheet from "../components/BottomSheet";
import Button from "../components/Button";
import Dialog from "../components/Dialog";
import Toggle from "../components/form/Toggle";
import TopBarBack from "../components/layout/TopBarBack";
import SettingsRow from "../components/settings/SettingsRow";
import SettingsSection from "../components/settings/SettingsSection";
import WithdrawSheet from "../components/settings/WithdrawSheet";
import { TERMS } from "../constants/auth";
import {
  APP_VERSION,
  NOTIFICATION_SETTINGS,
  PRIVACY_SETTINGS,
} from "../constants/settings";
import useAuth from "../hooks/useAuth";
import useMyProfile from "../hooks/useMyProfile";
import useMySettings from "../hooks/useMySettings";
import useSavedAlleys from "../hooks/useSavedAlleys";
import useToast from "../hooks/useToast";
import { ROUTE_PATHS } from "../routes/paths";
import { clearLastConditions } from "../storage/lastConditions";
import { removeSavedAlleys } from "../storage/savedAlleys";
import type { TermKey } from "../types/auth";
import type { SettingKey } from "../types/user";
import styles from "./SettingsPage.module.css";

type OpenSheet = "clearHistory" | "withdraw" | null;

const COMING_SOON_NOTICE = "곧 열려요";
const HISTORY_CLEARED_NOTICE = "추천 기록을 모두 삭제했어요";

function SettingsPage() {
  const navigate = useNavigate();
  const { user, logOut } = useAuth();
  const [profileVersion, setProfileVersion] = useState(0);
  const profileState = useMyProfile(profileVersion);
  const { settings, updateSetting } = useMySettings();
  const { savedAlleys } = useSavedAlleys();
  const showToast = useToast();
  const [openSheet, setOpenSheet] = useState<OpenSheet>(null);
  const [openTerm, setOpenTerm] = useState<TermKey | null>(null);
  const viewingTerm = TERMS.find((term) => term.key === openTerm);
  const recommendationCount =
    profileState.status === "success"
      ? profileState.profile.recommendationCount
      : 0;

  const goHomeAfterLogout = () => navigate(ROUTE_PATHS.home, { replace: true });

  const renderToggle = (key: SettingKey, label: string) =>
    settings && (
      <Toggle
        checked={settings[key]}
        label={label}
        onChange={(checked) => updateSetting(key, checked)}
      />
    );

  const handleClearHistory = async () => {
    await deleteRecommendationHistory();
    if (user) clearLastConditions(user.id);
    setOpenSheet(null);
    setProfileVersion((version) => version + 1);
    showToast(HISTORY_CLEARED_NOTICE);
  };

  const handleWithdraw = async () => {
    if (!user) return;
    await deleteMyAccount();
    removeSavedAlleys(user.id);
    clearLastConditions(user.id);
    await logOut(goHomeAfterLogout);
  };

  return (
    <>
      <TopBarBack title="설정" />
      <main className={styles.body}>
        <SettingsSection title="ACCOUNT">
          <SettingsRow
            label="프로필 수정"
            description="닉네임, 업종, 창업 단계"
            onClick={() => navigate(ROUTE_PATHS.settingsProfile)}
          />
          <SettingsRow
            label="이메일"
            trailing={<span className={styles.value}>{user?.email}</span>}
          />
          <SettingsRow
            label="비밀번호 변경"
            onClick={() => navigate(ROUTE_PATHS.settingsPassword)}
          />
        </SettingsSection>

        <SettingsSection title="NOTIFICATION">
          {NOTIFICATION_SETTINGS.map((item) => (
            <SettingsRow
              key={item.key}
              label={item.label}
              description={"description" in item ? item.description : undefined}
              trailing={renderToggle(item.key, item.label)}
            />
          ))}
        </SettingsSection>

        <SettingsSection title="PRIVACY">
          {PRIVACY_SETTINGS.map((item) => (
            <SettingsRow
              key={item.key}
              label={item.label}
              description={item.description}
              trailing={renderToggle(item.key, item.label)}
            />
          ))}
          <SettingsRow
            label="추천 기록 전체 삭제"
            onClick={() => setOpenSheet("clearHistory")}
          />
        </SettingsSection>

        <SettingsSection title="SUPPORT">
          <SettingsRow
            label="공지사항"
            onClick={() => showToast(COMING_SOON_NOTICE)}
          />
          <SettingsRow
            label="문의하기"
            onClick={() => showToast(COMING_SOON_NOTICE)}
          />
          <SettingsRow
            label="이용약관"
            onClick={() => setOpenTerm("service")}
          />
          <SettingsRow
            label="개인정보처리방침"
            onClick={() => setOpenTerm("privacy")}
          />
          <SettingsRow
            label="앱 버전"
            trailing={
              <span className={`font-display ${styles.value}`}>
                {APP_VERSION}
              </span>
            }
          />
        </SettingsSection>

        <div className={styles.accountActions}>
          <button
            type="button"
            className={styles.logout}
            onClick={() => logOut(goHomeAfterLogout)}
          >
            로그아웃
          </button>
          <span className={styles.divider} aria-hidden="true" />
          <button
            type="button"
            className={styles.withdraw}
            onClick={() => setOpenSheet("withdraw")}
          >
            회원 탈퇴
          </button>
        </div>
      </main>

      <BottomSheet
        open={viewingTerm !== undefined}
        title={viewingTerm?.label ?? ""}
        onClose={() => setOpenTerm(null)}
      >
        <p className={styles.sheetBody}>{viewingTerm?.body}</p>
        <Button onClick={() => setOpenTerm(null)}>확인</Button>
      </BottomSheet>

      <Dialog
        open={openSheet === "clearHistory"}
        title="추천 기록을 모두 삭제할까요?"
        body={`지금까지 받은 추천 ${recommendationCount}건이 삭제되고 되돌릴 수 없어요. 저장한 골목은 그대로 남아요.`}
        confirmLabel="삭제"
        destructive
        onConfirm={handleClearHistory}
        onClose={() => setOpenSheet(null)}
      />

      <WithdrawSheet
        open={openSheet === "withdraw"}
        savedCount={savedAlleys.length}
        recommendationCount={recommendationCount}
        inquiryCount={
          profileState.status === "success"
            ? profileState.profile.inquiryCount
            : 0
        }
        onConfirm={handleWithdraw}
        onClose={() => setOpenSheet(null)}
      />
    </>
  );
}

export default SettingsPage;
