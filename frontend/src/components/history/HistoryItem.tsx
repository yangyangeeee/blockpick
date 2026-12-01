import { Link } from "react-router";
import iconChevronRight from "../../assets/icons/icon-chevron-right.svg";
import { toResultPath } from "../../routes/paths";
import type { Recommendation } from "../../types/recommendation";
import { formatKoreanDate } from "../../utils/format";
import { buildConditionTags } from "../../utils/survey";
import styles from "./HistoryItem.module.css";

interface HistoryItemProps {
  recommendation: Recommendation;
}

function HistoryItem({ recommendation }: HistoryItemProps) {
  const [topAlley] = recommendation.alleys;

  return (
    <li className={styles.item}>
      <Link className={styles.link} to={toResultPath(recommendation.id)}>
        <span className={styles.text}>
          <span className={styles.date}>
            {formatKoreanDate(recommendation.createdAt)}
          </span>
          <span className={styles.conditions}>
            {buildConditionTags(recommendation.conditions).join(" · ")}
          </span>
          {topAlley && (
            <span className={styles.top}>
              1위 {topAlley.name} · {topAlley.score}점 · 골목{" "}
              {recommendation.alleys.length}곳
            </span>
          )}
        </span>
        <img src={iconChevronRight} width={18} height={18} alt="" />
      </Link>
    </li>
  );
}

export default HistoryItem;
