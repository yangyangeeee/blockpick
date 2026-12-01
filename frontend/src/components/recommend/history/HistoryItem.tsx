import { Link } from "react-router";
import iconChevronRight from "../../../assets/icons/icon-chevron-right.svg";
import { toResultPath } from "../../../routes/paths";
import type { Recommendation } from "../../../types/recommendation";
import { formatDotDate } from "../../../utils/format";
import { buildConditionTags } from "../../../utils/survey";
import styles from "./HistoryItem.module.css";

interface HistoryItemProps {
  recommendation: Recommendation;
  isLatest: boolean;
}

function HistoryItem({ recommendation, isLatest }: HistoryItemProps) {
  const [topAlley] = recommendation.alleys;

  return (
    <li>
      <Link
        className={`${styles.card} ${isLatest ? styles.latest : ""}`}
        to={toResultPath(recommendation.id)}
      >
        <span className={styles.header}>
          <span className={styles.dateRow}>
            <span className={`font-display ${styles.date}`}>
              {formatDotDate(recommendation.createdAt)}
            </span>
            {isLatest && <span className={styles.badge}>최근</span>}
          </span>
          <img src={iconChevronRight} width={16} height={16} alt="" />
        </span>
        <span className={styles.conditions}>
          {buildConditionTags(recommendation.conditions).join(" · ")}
        </span>
        {topAlley && (
          <span className={styles.top}>
            <span className={styles.rank}>1위</span>
            <span className={styles.name}>{topAlley.name}</span>
            <span className={`font-display ${styles.score}`}>
              {topAlley.score}
              <span className="sr-only">점</span>
            </span>
          </span>
        )}
      </Link>
    </li>
  );
}

export default HistoryItem;
