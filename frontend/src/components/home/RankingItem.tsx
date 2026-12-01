import { Link } from "react-router";
import { toAlleyDetailPath } from "../../routes/paths";
import type { RankedAlley } from "../../types/alley";
import type { RankChange } from "../../types/search";
import AlleyPhoto from "../alley/AlleyPhoto";
import styles from "./RankingItem.module.css";

interface RankingItemProps {
  alley: RankedAlley;
}

function describeRankChange(change: RankChange) {
  if (change === "NEW") return { text: "NEW", label: "새로 진입", up: true };
  if (change > 0)
    return { text: `▲${change}`, label: `${change}계단 상승`, up: true };
  if (change < 0)
    return { text: `▼${-change}`, label: `${-change}계단 하락`, up: false };
  return { text: "—", label: "순위 변동 없음", up: false };
}

function RankingItem({ alley }: RankingItemProps) {
  const change = describeRankChange(alley.rankChange);

  return (
    <li className={styles.item}>
      <Link className={styles.link} to={toAlleyDetailPath(alley.alleyId)}>
        <span
          className={`font-display ${styles.rank} ${alley.rank === 1 ? styles.first : ""}`}
        >
          {alley.rank}
          <span className="sr-only">위</span>
        </span>
        <AlleyPhoto photoUrl={alley.photoUrl} alt="" size="compact" />
        <span className={styles.text}>
          <span className={styles.name}>{alley.name}</span>
          <span className={styles.district}>{alley.districtName}</span>
        </span>
        <span className={styles.scoreBox}>
          <span className={`font-display ${styles.score}`}>
            {alley.score}
            <span className="sr-only">점</span>
          </span>
          <span
            className={`font-display ${styles.change} ${change.up ? styles.up : ""}`}
          >
            <span aria-hidden="true">{change.text}</span>
            <span className="sr-only">, {change.label}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}

export default RankingItem;
