import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { resetPassword, verifyResetToken } from "../../api/auth";
import logoSymbol from "../../assets/logo/logo-symbol.svg";
import Button from "../../components/Button";
import EmptyPanel from "../../components/EmptyPanel";
import StatusLayout from "../../components/StatusLayout";
import TextField from "../../components/form/TextField";
import TopBarBack from "../../components/layout/TopBarBack";
import useAuth from "../../hooks/useAuth";
import { RESET_TOKEN_PARAM, ROUTE_PATHS } from "../../routes/paths";
import { isValidPassword } from "../../utils/authValidation";
import {
  getConfirmFeedback,
  getNewPasswordFeedback,
} from "../../utils/passwordFeedback";
import styles from "./ResetPasswordPage.module.css";

type ResetState =
  | { status: "checking" }
  | { status: "ready"; email: string }
  | { status: "expired" }
  | { status: "done" };

interface ResetFormProps {
  email: string;
  onSubmit: (password: string) => Promise<void>;
}

function ResetForm({ email, onSubmit }: ResetFormProps) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isTouched, setIsTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit =
    isValidPassword(password) && password === confirm && !isSubmitting;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setIsSubmitting(true);
    await onSubmit(password);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h1 className={styles.title}>새 비밀번호를{"\n"}입력해 주세요</h1>
      <p className={styles.account}>{email} 계정</p>
      <div className={styles.fields}>
        <TextField
          label="새 비밀번호"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          onBlur={() => setIsTouched(true)}
          autoFocus
          {...getNewPasswordFeedback(password, isTouched)}
        />
        <TextField
          label="새 비밀번호 확인"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
          {...getConfirmFeedback(password, confirm)}
        />
      </div>
      <Button
        type="submit"
        arrow
        className={styles.submit}
        disabled={!canSubmit}
      >
        비밀번호 변경하기
      </Button>
    </form>
  );
}

function ResetDone() {
  const navigate = useNavigate();

  return (
    <div className={styles.done}>
      <img
        className={styles.symbol}
        src={logoSymbol}
        width={64}
        height={64}
        alt=""
      />
      <p className={`font-display ${styles.eyebrow}`}>DONE</p>
      <h1 className={styles.doneTitle}>비밀번호를 바꿨어요</h1>
      <p className={styles.description}>
        새 비밀번호로 다시 로그인해 주세요.{"\n"}다른 기기에서는 자동으로
        로그아웃돼요.
      </p>
      <Button
        arrow
        className={styles.submit}
        onClick={() => navigate(ROUTE_PATHS.login, { replace: true })}
      >
        로그인하기
      </Button>
    </div>
  );
}

function ResetExpired() {
  const navigate = useNavigate();

  return (
    <StatusLayout
      className={styles.expired}
      actions={
        <>
          <Button
            arrow
            onClick={() =>
              navigate(ROUTE_PATHS.forgotPassword, { replace: true })
            }
          >
            재설정 메일 다시 받기
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(ROUTE_PATHS.login, { replace: true })}
          >
            로그인으로
          </Button>
        </>
      }
    >
      <EmptyPanel
        role="alert"
        tone="danger"
        eyebrow="EXPIRED"
        title="링크가 만료됐어요"
        description={
          "보안을 위해 재설정 링크는 30분 동안만 쓸 수 있어요.\n메일을 다시 받아 주세요"
        }
      />
    </StatusLayout>
  );
}

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get(RESET_TOKEN_PARAM);
  const { user, logOut } = useAuth();
  const [state, setState] = useState<ResetState>({ status: "checking" });

  useEffect(() => {
    if (!token) return;
    let ignore = false;

    verifyResetToken(token)
      .then((email) => {
        if (!ignore) setState({ status: "ready", email });
      })
      .catch(() => {
        if (!ignore) setState({ status: "expired" });
      });

    return () => {
      ignore = true;
    };
  }, [token]);

  const view: ResetState = token ? state : { status: "expired" };

  const handleReset = async (password: string) => {
    if (!token) return;
    try {
      await resetPassword(token, password);
      if (user) await logOut();
      setState({ status: "done" });
    } catch {
      setState({ status: "expired" });
    }
  };

  return (
    <>
      <TopBarBack
        title={view.status === "ready" ? "새 비밀번호 설정" : undefined}
      />
      <main>
        {view.status === "ready" && (
          <ResetForm email={view.email} onSubmit={handleReset} />
        )}
        {view.status === "done" && <ResetDone />}
        {view.status === "expired" && <ResetExpired />}
      </main>
    </>
  );
}

export default ResetPasswordPage;
