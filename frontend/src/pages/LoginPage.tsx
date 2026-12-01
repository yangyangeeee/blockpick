import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import Button from "../components/Button";
import Logo from "../components/Logo";
import TextField from "../components/form/TextField";
import TopBarBack from "../components/layout/TopBarBack";
import useAuth from "../hooks/useAuth";
import usePendingSave from "../hooks/usePendingSave";
import {
  isSafeRedirect,
  LOGIN_REDIRECT_PARAM,
  ROUTE_PATHS,
} from "../routes/paths";
import styles from "./LoginPage.module.css";

const LOGIN_FAILED_MESSAGE = "이메일 또는 비밀번호가 맞지 않아요";

function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, logIn } = useAuth();
  const applyPendingSave = usePendingSave();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hasError, setHasError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawRedirect = searchParams.get(LOGIN_REDIRECT_PARAM);
  const redirectTo = isSafeRedirect(rawRedirect)
    ? rawRedirect
    : ROUTE_PATHS.home;

  if (user && !isSubmitting) return <Navigate to={redirectTo} replace />;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const loggedIn = await logIn(email, password);
      applyPendingSave(loggedIn.id);
      navigate(redirectTo, { replace: true });
    } catch {
      setHasError(true);
      setIsSubmitting(false);
    }
  };

  const clearError = () => setHasError(false);

  return (
    <>
      <TopBarBack />
      <main className={styles.body}>
        <Logo size="large" />
        <h1 className={styles.title}>
          저장한 골목을{"\n"}언제든 다시 볼 수 있어요
        </h1>
        <p className={styles.description}>
          추천은 로그인 없이도 받을 수 있어요
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextField
            label="이메일"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(value) => {
              setEmail(value);
              clearError();
            }}
            status={hasError ? "error" : "default"}
          />
          <TextField
            label="비밀번호"
            type="password"
            autoComplete="current-password"
            placeholder="8자 이상"
            value={password}
            onChange={(value) => {
              setPassword(value);
              clearError();
            }}
            status={hasError ? "error" : "default"}
            message={hasError ? LOGIN_FAILED_MESSAGE : undefined}
          />
          <Button
            type="submit"
            arrow
            className={styles.submit}
            disabled={!email || !password || isSubmitting}
          >
            로그인
          </Button>
        </form>

        <Link className={styles.forgot} to={ROUTE_PATHS.forgotPassword}>
          비밀번호를 잊었나요?
        </Link>

        <p className={styles.signup}>
          처음이신가요?
          <Link className={styles.signupLink} to={ROUTE_PATHS.signup}>
            회원가입
          </Link>
        </p>

        <p className={`font-display ${styles.copyright}`}>© 2026 BLOCK PICK</p>
      </main>
    </>
  );
}

export default LoginPage;
