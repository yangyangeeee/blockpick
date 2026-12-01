import type { ReactNode } from "react";
import styles from "./EmptyPanel.module.css";

interface EmptyPanelProps {
  title: string;
  description: string;
  tone?: "accent" | "danger";
  eyebrow?: string;
  children?: ReactNode;
}

function EmptyPanel({
  title,
  description,
  tone = "accent",
  eyebrow,
  children,
}: EmptyPanelProps) {
  return (
    <div className={styles.panel}>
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
