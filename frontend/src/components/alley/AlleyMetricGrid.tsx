import styles from "./AlleyMetricGrid.module.css";

export interface AlleyMetric {
  label: string;
  value: string;
  unit: string;
}

interface AlleyMetricGridProps {
  metrics: AlleyMetric[];
}

function AlleyMetricGrid({ metrics }: AlleyMetricGridProps) {
  return (
    <dl className={styles.grid}>
      {metrics.map(({ label, value, unit }) => (
        <div key={label} className={styles.metric}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.valueRow}>
            <span className={`font-display ${styles.value}`}>{value}</span>
            <span className={styles.unit}>{unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default AlleyMetricGrid;
