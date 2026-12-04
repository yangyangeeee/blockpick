import type { SafetyFinding } from "../../../types/alley";
import { formatIsoAsDots } from "../../../utils/format";
import styles from "./SafetyFindingBox.module.css";

interface SafetyFindingBoxProps {
  finding: SafetyFinding;
}

function SafetyFindingBox({
  finding: { title, inspectedAt, items, actionStatus },
}: SafetyFindingBoxProps) {
  return (
    <div className={styles.box}>
      <div className={styles.header}>
        <p className={styles.title}>{title}</p>
        <time className={`font-display ${styles.date}`} dateTime={inspectedAt}>
          {formatIsoAsDots(inspectedAt)}
        </time>
      </div>
      <ul className={styles.items}>
        {items.map((item) => (
          <li key={item}>· {item}</li>
        ))}
      </ul>
      <p className={styles.status}>조치 상태: {actionStatus}</p>
    </div>
  );
}

export default SafetyFindingBox;
