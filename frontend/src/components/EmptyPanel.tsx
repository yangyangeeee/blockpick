import type { ReactNode } from "react";
import styles from "./EmptyPanel.module.css";

interface EmptyPanelProps {
  title: string;
  description: string;
  tone?: "accent" | "danger";
  eyebrow?: string;
  role?: "alert";
  children?: ReactNode;
}

function EmptyPanel({
  title,
  description,
  tone = "accent",
  eyebrow,
  role,
  children,
}: EmptyPanelProps) {
  return (
    <div className={styles.panel} role={role}>
      <div className={styles.message}>
        <span
          className={`${styles.mark} ${tone === "danger" ? styles.danger : ""}`}
          aria-hidden="true"
        >
          <span className={styles.markFrame} />
          <span className={styles.markBlock} />
        </span>
        {eyebrow && (
          <p className={`font-display ${styles.eyebrow}`}>{eyebrow}</p>
        )}
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </div>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}

export default EmptyPanel;
