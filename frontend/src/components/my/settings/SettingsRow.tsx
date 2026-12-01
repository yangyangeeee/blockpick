import type { ReactNode } from "react";
import iconChevronRight from "../../../assets/icons/icon-chevron-right.svg";
import styles from "./Settings.module.css";

interface SettingsRowProps {
  label: string;
  description?: string;
  trailing?: ReactNode;
  onClick?: () => void;
}

function SettingsRow({
  label,
  description,
  trailing,
  onClick,
}: SettingsRowProps) {
  const content = (
    <>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        {description && (
          <span className={styles.description}>{description}</span>
        )}
      </span>
      {onClick ? (
        <img src={iconChevronRight} width={18} height={18} alt="" />
      ) : (
        trailing
      )}
    </>
  );

  return (
    <li className={styles.row}>
      {onClick ? (
        <button type="button" className={styles.rowButton} onClick={onClick}>
          {content}
        </button>
      ) : (
        <div className={styles.rowContent}>{content}</div>
      )}
    </li>
  );
}

export default SettingsRow;
