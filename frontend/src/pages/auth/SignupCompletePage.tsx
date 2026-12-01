import {
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router";
import logoSymbol from "../../assets/logo/logo-symbol.svg";
import Button from "../../components/Button";
import AlleyPhoto from "../../components/alley/AlleyPhoto";
import useAuth from "../../hooks/useAuth";
import { readSafeRedirect, ROUTE_PATHS } from "../../routes/paths";
import type { PendingSave } from "../../storage/pendingSave";
import styles from "./SignupCompletePage.module.css";

export interface SignupCompleteState {
  savedAlley: PendingSave | null;
}

function readSavedAlley(state: unknown): PendingSave | null {
  if (typeof state !== "object" || state === null) return null;
  return (state as Partial<SignupCompleteState>).savedAlley ?? null;
}

function SignupCompletePage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const redirect = readSafeRedirect(searchParams);
  const savedAlley = readSavedAlley(state);

  if (!user) return <Navigate to={ROUTE_PATHS.home} replace />;

  const goHome = () => navigate(ROUTE_PATHS.home, { replace: true });

  return (
    <main className={`${styles.body} ${redirect ? styles.returning : ""}`}>
      <img
        className={styles.symbol}
        src={logoSymbol}
        width={redirect ? 64 : 72}
        height={redirect ? 64 : 72}
        alt=""
      />
      <p className={`font-display ${styles.eyebrow}`}>WELCOME</p>
      <h1 className={styles.title}>
        {user.nickname}님,{"\n"}가입을 환영해요
      </h1>

      {redirect ? (
        savedAlley && (
          <div className={styles.savedCard}>
            <AlleyPhoto photoUrl={savedAlley.photoUrl} alt="" size="small" />
            <p className={styles.savedText}>
              <span className={styles.savedLabel}>보던 골목을 저장했어요</span>
              <span className={styles.savedName}>{savedAlley.name}</span>
            </p>
          </div>
        )
      ) : (
        <p className={styles.description}>
          조건 5가지만 알려주면{"\n"}나에게 맞는 골목을 바로 찾아드릴게요
        </p>
      )}

      <div className={styles.actions}>
        {redirect ? (
          <Button arrow onClick={() => navigate(redirect, { replace: true })}>
            {savedAlley ? "보던 골목으로 돌아가기" : "보던 화면으로 돌아가기"}
          </Button>
        ) : (
          <Button arrow onClick={() => navigate(ROUTE_PATHS.survey)}>
            내 골목 추천 받기
          </Button>
        )}
        <Button variant="secondary" onClick={goHome}>
          홈으로 가기
        </Button>
      </div>
    </main>
  );
}

export default SignupCompletePage;
