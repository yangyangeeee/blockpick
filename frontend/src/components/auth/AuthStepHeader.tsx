import { SIGNUP_TOTAL_STEPS } from "../../constants/auth";
import styles from "./AuthStepHeader.module.css";

interface AuthStepHeaderProps {
  step: number;
  title: string;
}

function AuthStepHeader({ step, title }: AuthStepHeaderProps) {
  return (
    <header className={styles.header}>
      <p className={`font-display ${styles.step}`}>
        <span className={styles.current}>STEP {step}</span>
        <span className={styles.total}>/ {SIGNUP_TOTAL_STEPS}</span>
      </p>
      <h1 className={styles.title}>{title}</h1>
    </header>
  );
}

export default AuthStepHeader;
