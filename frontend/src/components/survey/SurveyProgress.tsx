import styles from "./SurveyProgress.module.css";

interface SurveyProgressProps {
  current: number;
  total: number;
}

function SurveyProgress({ current, total }: SurveyProgressProps) {
  const percent = (current / total) * 100;

  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label="질문 진행률"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}

export default SurveyProgress;
