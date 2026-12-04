import type { AlleySafety } from "../../../types/alley";
import { formatIsoAsDots } from "../../../utils/format";
import SafetyFacilityCard from "./SafetyFacilityCard";
import styles from "./AlleySafetySection.module.css";

interface AlleySafetySectionProps {
  safety: AlleySafety;
}

function AlleySafetySection({ safety }: AlleySafetySectionProps) {
  const { radiusM, sourceSummary, baseDate, facilities, unavailable } = safety;

  return (
    <section className={styles.section} aria-labelledby="alley-safety-title">
      <div className={styles.header}>
        <h2 id="alley-safety-title" className={styles.title}>
          골목 안전 정보
        </h2>
        <p className={styles.radius}>반경 {radiusM.toLocaleString("ko-KR")}m</p>
      </div>
      <p className={styles.basis}>
        {sourceSummary} · {formatIsoAsDots(baseDate)} 기준
      </p>

      <div className={styles.facilities}>
        {facilities.map((facility) => (
          <SafetyFacilityCard key={facility.name} facility={facility} />
        ))}
      </div>

      {unavailable.length > 0 && (
        <div className={styles.unavailable}>
          <h3 className={styles.unavailableTitle}>
            아직 골목 단위로 볼 수 없는 정보
          </h3>
          <dl className={styles.unavailableList}>
            {unavailable.map(({ label, reason }) => (
              <div key={label} className={styles.unavailableRow}>
                <dt>{label}</dt>
                <dd className={styles.unavailableReason}>{reason}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <p className={styles.source}>출처: {safety.sourceDetail}</p>
    </section>
  );
}

export default AlleySafetySection;
