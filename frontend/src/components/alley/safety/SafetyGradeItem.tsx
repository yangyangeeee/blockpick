import type { SafetyGrade } from "../../../types/alley";
import { formatIsoAsDots } from "../../../utils/format";
import styles from "./SafetyGradeItem.module.css";

interface SafetyGradeItemProps {
  grade: SafetyGrade;
}

function SafetyGradeItem({
  grade: { category, grade, inspectedAt },
}: SafetyGradeItemProps) {
  if (grade === null) {
    return (
      <li className={`${styles.item} ${styles.empty}`}>
        <span className={styles.category}>{category}</span>
        <span className={styles.emptyValue}>정보 없음</span>
        <span className={styles.date}>연결 안 됨</span>
      </li>
    );
  }

  return (
    <li className={styles.item}>
      <span className={styles.category}>{category}</span>
      <span className={`font-display ${styles.grade}`}>{grade}</span>
      {inspectedAt && (
        <span className={styles.date}>{formatIsoAsDots(inspectedAt)}</span>
      )}
    </li>
  );
}

export default SafetyGradeItem;
