import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import logoSymbol from "../../assets/logo/logo-symbol.svg";
import { toAlleyDetailPath } from "../../routes/paths";
import type { AlleyRecommendation } from "../../types/recommendation";
import { formatCount, formatManWon, formatRank } from "../../utils/format";
import Button from "../Button";
import Label from "../Label";
import Score from "../Score";
import AlleyPhoto from "./AlleyPhoto";
import styles from "./TopAlleyCard.module.css";

const NOTICE_DURATION_MS = 2500;

interface TopAlleyCardProps {
  alley: AlleyRecommendation;
  competitorLabel: string;
}

function TopAlleyCard({ alley, competitorLabel }: TopAlleyCardProps) {
  const navigate = useNavigate();
  const [isSaveNoticeVisible, setIsSaveNoticeVisible] = useState(false);

  useEffect(() => {
    if (!isSaveNoticeVisible) return;
    const timer = setTimeout(
      () => setIsSaveNoticeVisible(false),
      NOTICE_DURATION_MS,
    );
    return () => clearTimeout(timer);
  }, [isSaveNoticeVisible]);

  const metrics = [
    {
      label: "주말 유동인구",
      value: formatCount(alley.metrics.weekendFootTraffic),
    },
    { label: competitorLabel, value: `${alley.metrics.competitorCount}곳` },
    { label: "월 임대료", value: formatManWon(alley.metrics.monthlyRent) },
  ];

  return (
    <article className={styles.card} aria-labelledby={alley.alleyId}>
      <AlleyPhoto photoUrl={alley.photoUrl} alt={alley.name} size="large">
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
          onClick={() => setIsSaveNoticeVisible(true)}
        >
          저장
        </Button>
        <Button
          arrow
          onClick={() => navigate(toAlleyDetailPath(alley.alleyId))}
        >
          상세 분석 보기
        </Button>
        {/* TODO: 로그인·저장 기능 구현 후 실제 저장으로 교체 */}
        <p className={styles.notice} role="status">
          {isSaveNoticeVisible ? "저장 기능은 곧 열려요" : ""}
        </p>
      </div>
    </article>
  );
}

export default TopAlleyCard;
