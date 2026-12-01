import styles from "./Score.module.css";

const MAX_SCORE = 100;

interface ScoreProps {
  value: number;
}

function Score({ value }: ScoreProps) {
  return (
    <span className={`font-display ${styles.score}`}>
      <span className={styles.value}>{value}</span>
      <span className={styles.max} aria-hidden="true">
        /{MAX_SCORE}
      </span>
      <span className="sr-only">점 (100점 만점)</span>
    </span>
  );
}

export default Score;
