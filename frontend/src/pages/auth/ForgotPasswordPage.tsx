import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { requestPasswordReset } from "../../api/auth";
import logoSymbol from "../../assets/logo/logo-symbol.svg";
import Button from "../../components/Button";
import TextField from "../../components/form/TextField";
import TopBarBack from "../../components/layout/TopBarBack";
import useToast from "../../hooks/useToast";
import { ROUTE_PATHS } from "../../routes/paths";
import { isValidEmail } from "../../utils/authValidation";
import styles from "./ForgotPasswordPage.module.css";

const RESEND_COOLDOWN_SECONDS = 30;
const SECOND_MS = 1000;

interface SentViewProps {
  email: string;
}

function SentView({ email }: SentViewProps) {
  const navigate = useNavigate();
  const showToast = useToast();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown === 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), SECOND_MS);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleResend = async () => {
    await requestPasswordReset(email);
    setCooldown(RESEND_COOLDOWN_SECONDS);
    showToast("메일을 다시 보냈어요");
  };

  return (
    <div className={styles.sent}>
      <img
        className={styles.symbol}
        src={logoSymbol}
        width={64}
        height={64}
        alt=""
      />
      <p className={`font-display ${styles.eyebrow}`}>SENT</p>
      <h1 className={styles.sentTitle}>메일을 보냈어요</h1>
      <p className={styles.description}>
        <strong className={styles.email}>{email}</strong>으로 보낸 링크를 눌러
        새 비밀번호를 설정해 주세요. 링크는 30분 동안 유효해요.
      </p>
      <div className={styles.footer}>
        <Button
          arrow
          onClick={() => navigate(ROUTE_PATHS.login, { replace: true })}
        >
          로그인으로 돌아가기
        </Button>
        <p className={styles.resend}>
          메일이 안 왔나요?
          <button
            type="button"
            className={styles.resendButton}
            onClick={handleResend}
            disabled={cooldown > 0}
          >
            {cooldown > 0 ? `${cooldown}초 뒤 다시 보내기` : "다시 보내기"}
          </button>
        </p>
      </div>
    </div>
  );
}

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isTouched, setIsTouched] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const trimmed = email.trim();
  const showFormatError = isTouched && trimmed !== "" && !isValidEmail(trimmed);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isValidEmail(trimmed)) return;
    setIsSubmitting(true);
    await requestPasswordReset(trimmed);
    setIsSubmitting(false);
    setSentTo(trimmed);
  };

  return (
    <>
      <TopBarBack title={sentTo ? undefined : "비밀번호 찾기"} />
      <main>
        {sentTo ? (
          <SentView email={sentTo} />
        ) : (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <h1 className={styles.title}>가입한 이메일을{"\n"}알려주세요</h1>
            <p className={styles.description}>
              비밀번호를 다시 설정할 수 있는 링크를 보내드려요
            </p>
            <div className={styles.field}>
              <TextField
                label="이메일"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={setEmail}
                onBlur={() => setIsTouched(true)}
                status={showFormatError ? "error" : "default"}
                message={
                  showFormatError ? "이메일 형식을 확인해 주세요" : undefined
                }
                autoFocus
              />
            </div>
            <Button
              type="submit"
              arrow
              className={styles.submit}
              disabled={!isValidEmail(trimmed) || isSubmitting}
            >
              재설정 링크 보내기
            </Button>
          </form>
        )}
      </main>
    </>
  );
}

export default ForgotPasswordPage;
