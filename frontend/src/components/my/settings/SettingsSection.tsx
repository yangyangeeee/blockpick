import { useId } from "react";
import type { ReactNode } from "react";
import styles from "./Settings.module.css";

interface SettingsSectionProps {
  title: string;
  children: ReactNode;
}

function SettingsSection({ title, children }: SettingsSectionProps) {
  const titleId = useId();

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 id={titleId} className={`font-display ${styles.sectionTitle}`}>
        {title}
      </h2>
      <ul className={styles.rows}>{children}</ul>
    </section>
  );
}

export default SettingsSection;
