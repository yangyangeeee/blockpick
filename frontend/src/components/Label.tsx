import type { ReactNode } from "react";
import styles from "./Label.module.css";

interface LabelProps {
  children: ReactNode;
  className?: string;
}

function Label({ children, className }: LabelProps) {
  return (
    <span className={`font-display ${styles.label} ${className ?? ""}`}>
      {children}
    </span>
  );
}

export default Label;
