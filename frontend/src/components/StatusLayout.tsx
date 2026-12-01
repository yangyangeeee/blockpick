import type { ReactNode } from "react";
import styles from "./StatusLayout.module.css";

interface StatusLayoutProps {
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

function StatusLayout({ children, actions, className }: StatusLayoutProps) {
  return (
    <div className={[styles.layout, className].filter(Boolean).join(" ")}>
      {children}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}

export default StatusLayout;
