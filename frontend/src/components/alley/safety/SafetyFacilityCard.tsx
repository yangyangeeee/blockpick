import type { SafetyFacility } from "../../../types/alley";
import SafetyDiagnosisBox from "./SafetyDiagnosisBox";
import SafetyGradeItem from "./SafetyGradeItem";
import styles from "./SafetyFacilityCard.module.css";

interface SafetyFacilityCardProps {
  facility: SafetyFacility;
}

function SafetyFacilityCard({
  facility: { name, type, distanceM, grades, diagnosis, error },
}: SafetyFacilityCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.type}>{type} · 국토안전관리원 관리 시설</p>
        </div>
        <p className={`font-display ${styles.distance}`}>
          <span className="sr-only">골목에서 </span>
          {distanceM.toLocaleString("ko-KR")}m
        </p>
      </div>
      {error ? (
        <p className={styles.error}>점검 정보를 지금 불러올 수 없어요</p>
      ) : (
        <>
          <ul className={styles.grades} aria-label="안전 점검 등급">
            {grades.map((grade) => (
              <SafetyGradeItem key={grade.field} grade={grade} />
            ))}
          </ul>
          {diagnosis && <SafetyDiagnosisBox diagnosis={diagnosis} />}
        </>
      )}
    </article>
  );
}

export default SafetyFacilityCard;
