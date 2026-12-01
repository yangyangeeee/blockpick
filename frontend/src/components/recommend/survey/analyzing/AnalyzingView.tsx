import { useEffect, useState } from "react";
import logoSymbol from "../../../../assets/logo/logo-symbol.svg";
import {
  ANALYSIS_STAGES,
  EXPECTED_ANALYSIS_MS,
  MAX_PROGRESS_BEFORE_COMPLETE,
  PROGRESS_TICK_MS,
} from "../../../../constants/analysis";
import styles from "./AnalyzingView.module.css";

interface AnalyzingViewProps {
  title: string;
  isComplete: boolean;
}

const STAGE_DURATION_MS = EXPECTED_ANALYSIS_MS / ANALYSIS_STAGES.length;
const LAST_STAGE_INDEX = ANALYSIS_STAGES.length - 1;

function getProgress(elapsedMs: number, isComplete: boolean): number {
  if (isComplete) return 100;
  const ratio = elapsedMs / EXPECTED_ANALYSIS_MS;
  return Math.min(Math.round(ratio * 100), MAX_PROGRESS_BEFORE_COMPLETE);
}

function getCompletedStageCount(elapsedMs: number, isComplete: boolean) {
  if (isComplete) return ANALYSIS_STAGES.length;
  return Math.min(Math.floor(elapsedMs / STAGE_DURATION_MS), LAST_STAGE_INDEX);
}

function AnalyzingView({ title, isComplete }: AnalyzingViewProps) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (isComplete) return;
    const timer = setInterval(
      () => setElapsedMs((prev) => prev + PROGRESS_TICK_MS),
      PROGRESS_TICK_MS,
    );
    return () => clearInterval(timer);
  }, [isComplete]);

  const progress = getProgress(elapsedMs, isComplete);
  const completedCount = getCompletedStageCount(elapsedMs, isComplete);

  return (
    <div className={styles.view} aria-busy={!isComplete}>
      <img
        className={styles.logo}
        src={logoSymbol}
        width={64}
        height={64}
        alt=""
      />

      <p className={`font-display ${styles.eyebrow}`}>ANALYZING</p>
      <h1 className={styles.title}>{title}</h1>

      <div className={styles.progressHeader}>
        <span className={styles.progressLabel}>진행률</span>
        <span className={`font-display ${styles.progressValue}`}>
          {progress}%
        </span>
      </div>
      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-label="분석 진행률"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div
          className={styles.progressFill}
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className={styles.stages}>
        {ANALYSIS_STAGES.map((stage, index) => {
          const status =
            index < completedCount
              ? "done"
              : index === completedCount
                ? "active"
                : "pending";
          return (
            <li key={stage} className={`${styles.stage} ${styles[status]}`}>
              <span className={styles.marker} aria-hidden="true" />
              {stage}
            </li>
          );
        })}
      </ol>

      <p className={styles.note}>보통 5초 안에 끝나요</p>
    </div>
  );
}

export default AnalyzingView;
