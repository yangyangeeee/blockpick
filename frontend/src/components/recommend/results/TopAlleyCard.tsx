import { useNavigate } from "react-router";
import logoSymbol from "../../../assets/logo/logo-symbol.svg";
import useSavedAlleys from "../../../hooks/useSavedAlleys";
import { toAlleyDetailPath } from "../../../routes/paths";
import type { AlleyRecommendation } from "../../../types/recommendation";
import { formatCount, formatManWon, formatRank } from "../../../utils/format";
import Button from "../../Button";
import Label from "../../Label";
import Score from "../../Score";
import AlleyPhoto from "../../alley/AlleyPhoto";
import styles from "./TopAlleyCard.module.css";

interface TopAlleyCardProps {
  alley: AlleyRecommendation;
  competitorLabel: string;
  recommendationId: string;
}

function TopAlleyCard({
  alley,
  competitorLabel,
  recommendationId,
}: TopAlleyCardProps) {
  const navigate = useNavigate();
  const { isSaved, toggleSaved } = useSavedAlleys();
  const saved = isSaved(alley.alleyId);

  const handleSave = () => {
    toggleSaved({
      alleyId: alley.alleyId,
      name: alley.name,
      address: alley.address,
      score: alley.score,
      scoreBasis: "conditions",
      photoUrl: alley.photoUrl,
    });
  };

  const { weekendFootTraffic, competitorCount, monthlyRent } = alley.metrics;
  const metrics = [
    { label: "주말 유동인구", value: formatCount(weekendFootTraffic) },
    { label: competitorLabel, value: `${competitorCount}곳` },
    ...(monthlyRent !== null
      ? [{ label: "월 임대료", value: formatManWon(monthlyRent) }]
      : []),
  ];

  return (
    <article className={styles.card} aria-labelledby={alley.alleyId}>
      <AlleyPhoto
        photoUrl={alley.photoUrl}
        alt={alley.name}
        size="large"
        credit={alley.photoCredit}
      >
        <Label className={styles.rankLabel}>NO.{formatRank(alley.rank)}</Label>
      </AlleyPhoto>

      <div className={styles.heading}>
        <div className={styles.names}>
          <p className={styles.address}>{alley.address}</p>
          <h2 id={alley.alleyId} className={styles.name}>
            {alley.name}
          </h2>
        </div>
        <Score value={alley.score} />
      </div>

      <section className={styles.reason}>
        <h3 className={styles.reasonHeader}>
          <img src={logoSymbol} width={14} height={14} alt="" />
          <span className="font-display">BLOCK PICK 추천 근거</span>
        </h3>
        <p className={styles.reasonText}>{alley.reason}</p>
      </section>

      <dl className={styles.metrics}>
        {metrics.map(({ label, value }) => (
          <div key={label} className={styles.metric}>
            <dt className={styles.metricLabel}>{label}</dt>
            <dd className={`font-display ${styles.metricValue}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.actions}>
        <Button
          variant="secondary"
          className={styles.saveButton}
          aria-pressed={saved}
          onClick={handleSave}
        >
          {saved ? "저장됨" : "저장"}
        </Button>
        <Button
          arrow
          onClick={() =>
            navigate(toAlleyDetailPath(alley.alleyId, recommendationId))
          }
        >
          상세 분석 보기
        </Button>
      </div>
    </article>
  );
}

export default TopAlleyCard;
