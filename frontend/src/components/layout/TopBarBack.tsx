import type { ReactNode } from "react";
import iconBack from "../../assets/icons/icon-back.svg";
import useGoBack from "../../hooks/useGoBack";
import styles from "./TopBar.module.css";

interface TopBarBackProps {
  title?: string;
  right?: ReactNode;
}

function TopBarBack({ title, right }: TopBarBackProps) {
  const handleBack = useGoBack();

  return (
    <header className={`${styles.topBar} ${styles.back}`}>
      <button
        type="button"
        className={styles.iconButton}
        aria-label="뒤로 가기"
        onClick={handleBack}
      >
        <img src={iconBack} width={24} height={24} alt="" />
      </button>
      {title ? (
        <h1 className={styles.title}>{title}</h1>
      ) : (
        <span className={styles.title} />
      )}
      {right && <div className={`font-display ${styles.right}`}>{right}</div>}
    </header>
  );
}

export default TopBarBack;
