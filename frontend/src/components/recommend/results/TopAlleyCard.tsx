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

// 임대료는 33㎡ 매장을 가정한 상권 단위 추정이라 근거를 같이 보여 줌
const RENT_BASIS_NOTES = {
  REGION: "상권 평균 추정",
  SEOUL_AVERAGE: "서울 평균 추정",
} as const;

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

  const { weekendFootTraffic, competitorCount, monthlyRent, rentBasis } =
    alley.metrics;
  const metrics: { label: string; value: string; note?: string }[] = [
    { label: "주말 유동인구", value: formatCount(weekendFootTraffic) },
    { label: competitorLabel, value: `${competitorCount}곳` },
    ...(monthlyRent !== null
      ? [
          {
            label: "예상 월세",
            value: formatManWon(monthlyRent),
            note: RENT_BASIS_NOTES[rentBasis ?? "REGION"],
          },
        ]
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
        {alley.caution && (
          <div className={styles.caution}>
            <p className={styles.cautionLabel}>확인할 점</p>
            <p className={styles.cautionText}>{alley.caution}</p>
          </div>
        )}
      </section>

      <dl className={styles.metrics}>
        {metrics.map(({ label, value, note }) => (
          <div key={label} className={styles.metric}>
            <dt className={styles.metricLabel}>{label}</dt>
            <dd className={`font-display ${styles.metricValue}`}>{value}</dd>
            {note && <dd className={styles.metricNote}>{note}</dd>}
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
