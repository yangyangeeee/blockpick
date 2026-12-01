import { Link } from "react-router";
import iconBookmarkFilled from "../../assets/icons/icon-bookmark-filled.svg";
import { toAlleyDetailPath } from "../../routes/paths";
import type { SavedAlley } from "../../types/alley";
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

function SavedAlleyItem({ alley, scoreChange, onUnsave }: SavedAlleyItemProps) {
  const meta = [alley.address, `${formatKoreanDate(alley.savedAt)} 저장`]
    .filter(Boolean)
    .join(" · ");
  const change = scoreChange !== 0 ? describeChange(scoreChange) : null;

  return (
    <li className={styles.item}>
      <Link className={styles.link} to={toAlleyDetailPath(alley.alleyId)}>
        <AlleyPhoto photoUrl={alley.photoUrl} alt="" size="result" />
        <span className={styles.text}>
          <span className={styles.name}>{alley.name}</span>
          <span className={styles.meta}>{meta}</span>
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
          </span>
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
