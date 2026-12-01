import styles from "./MyStats.module.css";

export interface MyStat {
  label: string;
  value: number;
}

interface MyStatsProps {
  stats: MyStat[];
}

function MyStats({ stats }: MyStatsProps) {
  return (
    <dl className={styles.stats}>
      {stats.map(({ label, value }) => (
        <div key={label} className={styles.stat}>
          <dt className={styles.label}>{label}</dt>
          <dd className={`font-display ${styles.value}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default MyStats;
