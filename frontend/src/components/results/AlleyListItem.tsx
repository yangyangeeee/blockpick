import { Link } from "react-router";
import { toAlleyDetailPath } from "../../routes/paths";
import type { AlleyRecommendation } from "../../types/recommendation";
import { formatRank } from "../../utils/format";
import AlleyPhoto from "./AlleyPhoto";
import styles from "./AlleyListItem.module.css";

interface AlleyListItemProps {
  alley: AlleyRecommendation;
  recommendationId: string;
}

function AlleyListItem({ alley, recommendationId }: AlleyListItemProps) {
  return (
    <li className={styles.item}>
      <Link
        className={styles.link}
        to={toAlleyDetailPath(alley.alleyId, recommendationId)}
      >
        <span className={`font-display ${styles.rank}`}>
          {formatRank(alley.rank)}
        </span>
        <AlleyPhoto photoUrl={alley.photoUrl} alt="" size="thumb" />
        <span className={styles.text}>
          <span className={styles.name}>{alley.name}</span>
          <span className={styles.summary}>{alley.summary}</span>
        </span>
        <span className={`font-display ${styles.score}`}>
          {alley.score}
          <span className="sr-only">점</span>
        </span>
      </Link>
    </li>
  );
}

export default AlleyListItem;
