import type { SafetyDiagnosis } from "../../../types/alley";
import { formatIsoAsDots } from "../../../utils/format";
import styles from "./SafetyDiagnosisBox.module.css";

interface SafetyDiagnosisBoxProps {
  diagnosis: SafetyDiagnosis;
}

function SafetyDiagnosisBox({
  diagnosis: { date, status, findings },
}: SafetyDiagnosisBoxProps) {
  const year = date.slice(0, "YYYY".length);

  return (
    <div className={styles.box}>
      <div className={styles.header}>
        <p className={styles.title}>
          {year} 안전대진단 · 지적 {findings.length}건
        </p>
        <time className={`font-display ${styles.date}`} dateTime={date}>
          {formatIsoAsDots(date)}
        </time>
      </div>
      {findings.length > 0 && (
        <ul className={styles.items}>
          {findings.map((finding) => (
            <li key={finding}>· {finding}</li>
          ))}
        </ul>
      )}
      {status && <p className={styles.status}>조치 상태: {status}</p>}
    </div>
  );
}

export default SafetyDiagnosisBox;
