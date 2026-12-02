import { Link } from "react-router";
import { formatRank } from "../../utils/format";
import AlleyPhoto from "./AlleyPhoto";
import styles from "./AlleyListItem.module.css";

interface AlleyListItemProps {
  rank?: number;
  name: string;
  subtitle: string;
  score: number | null;
  photoUrl: string | null;
  to: string;
}

function AlleyListItem({
  rank,
  name,
  subtitle,
  score,
  photoUrl,
  to,
}: AlleyListItemProps) {
  return (
    <li className={styles.item}>
      <Link className={styles.link} to={to}>
        {rank !== undefined && (
          <span className={`font-display ${styles.rank}`}>
            {formatRank(rank)}
          </span>
        )}
        <AlleyPhoto photoUrl={photoUrl} alt="" size="thumb" />
        <span className={styles.text}>
          <span className={styles.name}>{name}</span>
          <span className={styles.summary}>{subtitle}</span>
        </span>
        {score !== null && (
          <span className={`font-display ${styles.score}`}>
            {score}
            <span className="sr-only">점</span>
          </span>
        )}
      </Link>
    </li>
  );
}

export default AlleyListItem;
