import { Link } from "react-router";
import { toAlleyDetailPath } from "../../routes/paths";
import type { WeeklyAlley } from "../../types/alley";
import { formatRank } from "../../utils/format";
import Label from "../Label";
import Score from "../Score";
import AlleyPhoto from "../alley/AlleyPhoto";
import styles from "./WeeklyFeatureCard.module.css";

interface WeeklyFeatureCardProps {
  alley: WeeklyAlley;
}

function WeeklyFeatureCard({ alley }: WeeklyFeatureCardProps) {
  return (
    <Link className={styles.card} to={toAlleyDetailPath(alley.alleyId)}>
      <AlleyPhoto
        photoUrl={alley.photoUrl}
        alt=""
        size="feature"
        credit={alley.photoCredit}
      >
        <Label className={styles.rankLabel}>NO.{formatRank(alley.rank)}</Label>
      </AlleyPhoto>
      <span className={styles.heading}>
        <span className={styles.names}>
          <span className={styles.address}>{alley.address}</span>
          <span className={styles.name}>{alley.name}</span>
        </span>
        <Score value={alley.score} />
      </span>
      <span className={styles.summary}>{alley.summary}</span>
    </Link>
  );
}

export default WeeklyFeatureCard;
