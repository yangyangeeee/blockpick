import { Navigate, useNavigate } from "react-router";
import logoSymbol from "../assets/logo/logo-symbol.svg";
import Button from "../components/Button";
import useAuth from "../hooks/useAuth";
import { ROUTE_PATHS } from "../routes/paths";
import styles from "./SignupCompletePage.module.css";

function SignupCompletePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  if (!user) return <Navigate to={ROUTE_PATHS.home} replace />;

  return (
    <main className={styles.body}>
      <img
        className={styles.symbol}
        src={logoSymbol}
        width={72}
        height={72}
        alt=""
      />
      <p className={`font-display ${styles.eyebrow}`}>WELCOME</p>
      <h1 className={styles.title}>
        {user.nickname}님,{"\n"}가입을 환영해요
      </h1>
      <p className={styles.description}>
        조건 5가지만 알려주면{"\n"}나에게 맞는 골목을 바로 찾아드릴게요
      </p>
      <div className={styles.actions}>
        <Button arrow onClick={() => navigate(ROUTE_PATHS.survey)}>
          내 골목 추천 받기
        </Button>
        <Button
          variant="secondary"
          onClick={() => navigate(ROUTE_PATHS.home, { replace: true })}
        >
          홈으로 가기
        </Button>
      </div>
    </main>
  );
}

export default SignupCompletePage;
