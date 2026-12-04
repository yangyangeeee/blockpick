import type { SafetyFacility } from "../../../types/alley";
import SafetyFindingBox from "./SafetyFindingBox";
import SafetyGradeItem from "./SafetyGradeItem";
import styles from "./SafetyFacilityCard.module.css";

interface SafetyFacilityCardProps {
  facility: SafetyFacility;
}

function SafetyFacilityCard({
  facility: { name, facilityType, distanceM, grades, finding },
}: SafetyFacilityCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.type}>{facilityType}</p>
        </div>
        <p className={`font-display ${styles.distance}`}>
          <span className="sr-only">골목에서 </span>
          {distanceM.toLocaleString("ko-KR")}m
        </p>
      </div>
      <ul className={styles.grades} aria-label="안전 점검 등급">
        {grades.map((grade) => (
          <SafetyGradeItem key={grade.category} grade={grade} />
        ))}
      </ul>
      {finding && <SafetyFindingBox finding={finding} />}
    </article>
  );
}

export default SafetyFacilityCard;
