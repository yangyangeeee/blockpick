import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import iconBack from "../../assets/icons/icon-back.svg";
import { ROUTE_PATHS } from "../../routes/paths";
import styles from "./TopBar.module.css";

const FIRST_ENTRY_KEY = "default";

interface TopBarBackProps {
  title?: string;
  right?: ReactNode;
}

function TopBarBack({ title, right }: TopBarBackProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (location.key === FIRST_ENTRY_KEY) {
      navigate(ROUTE_PATHS.home);
      return;
    }
    navigate(-1);
  };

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
