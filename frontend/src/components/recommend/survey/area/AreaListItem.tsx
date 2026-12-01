import type { ReactNode } from "react";
import styles from "./AreaListItem.module.css";

interface AreaListItemProps {
  icon: string;
  title: ReactNode;
  subtitle: string;
  onClick: () => void;
}

function AreaListItem({ icon, title, subtitle, onClick }: AreaListItemProps) {
  return (
    <li className={styles.item}>
      <button type="button" className={styles.button} onClick={onClick}>
        <img src={icon} width={18} height={18} alt="" />
        <span className={styles.text}>
          <span className={styles.title}>{title}</span>
          <span className={styles.subtitle}>{subtitle}</span>
        </span>
      </button>
    </li>
  );
}

export default AreaListItem;
