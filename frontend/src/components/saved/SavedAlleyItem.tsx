import { Link } from "react-router";
import iconBookmarkFilled from "../../assets/icons/icon-bookmark-filled.svg";
import { toAlleyDetailPath } from "../../routes/paths";
import type { SavedAlley, ScoreBasis } from "../../types/alley";
import { formatKoreanDate } from "../../utils/format";
import AlleyPhoto from "../alley/AlleyPhoto";
import styles from "./SavedAlleyItem.module.css";

interface SavedAlleyItemProps {
  alley: SavedAlley;
  scoreChange: number;
  onUnsave: () => void;
}

function describeChange(change: number) {
  if (change > 0) return { text: `▲ ${change}`, label: `${change}점 올랐어요` };
  return { text: `▼ ${-change}`, label: `${-change}점 내렸어요` };
}

const SCORE_BASIS_LABELS: Record<ScoreBasis, string> = {
  conditions: "내 조건",
  weekly: "주간 점수",
};

function SavedAlleyItem({ alley, scoreChange, onUnsave }: SavedAlleyItemProps) {
  const meta = [alley.address, `${formatKoreanDate(alley.savedAt)} 저장`]
    .filter(Boolean)
    .join(" · ");
  const change = scoreChange !== 0 ? describeChange(scoreChange) : null;
  const basis = alley.scoreBasis ?? "conditions";

  return (
    <li className={styles.item}>
      <Link className={styles.link} to={toAlleyDetailPath(alley.alleyId)}>
        <AlleyPhoto photoUrl={alley.photoUrl} alt="" size="result" />
        <span className={styles.text}>
          <span className={styles.name}>{alley.name}</span>
          <span className={styles.meta}>{meta}</span>
          {alley.score !== null && (
            <span className={styles.scoreRow}>
              <span className={`font-display ${styles.score}`}>
                {alley.score + scoreChange}
                <span className="sr-only">점</span>
              </span>
              {change && (
                <span
                  className={`font-display ${styles.change} ${scoreChange > 0 ? styles.up : ""}`}
                >
                  <span aria-hidden="true">{change.text}</span>
                  <span className="sr-only">, {change.label}</span>
                </span>
              )}
              <span className={`${styles.basis} ${styles[basis]}`}>
                {SCORE_BASIS_LABELS[basis]}
              </span>
            </span>
          )}
        </span>
      </Link>
      <button
        type="button"
        className={styles.unsave}
        aria-label={`${alley.name} 저장 취소`}
        onClick={onUnsave}
      >
        <img src={iconBookmarkFilled} width={20} height={20} alt="" />
      </button>
    </li>
  );
}

export default SavedAlleyItem;
