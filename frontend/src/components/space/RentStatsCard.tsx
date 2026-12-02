import type { RentStats } from "../../types/space";
import { formatSignedChange } from "../../utils/space";
import Label from "../Label";
import styles from "./RentStatsCard.module.css";

interface RentStatsCardProps {
  stats: RentStats;
}

const EMPTY_VALUE = "—";

// 비교할 직전 분기가 없으면 변화 대신 출처를 보여 줌
function describeChange(
  change: number | null,
  unit: string,
  basisNote: string,
): string {
  return change === null ? basisNote : formatSignedChange(change, unit);
}

function RentStatsCard({ stats }: RentStatsCardProps) {
  const basisNote =
    stats.basis === "SEOUL_AVERAGE" ? "서울 평균 · R-ONE" : "상권 평균 · R-ONE";
  const items = [
    {
      label: "1층 공실률",
      value: stats.vacancyRate ?? EMPTY_VALUE,
      unit: stats.vacancyRate === null ? "" : "%",
      note: describeChange(stats.vacancyRateChange, "%p", basisNote),
      good: stats.vacancyRateChange !== null && stats.vacancyRateChange < 0,
    },
    {
      label: "㎡당 월 임대료",
      value: stats.rentPerSqm ?? EMPTY_VALUE,
      unit: stats.rentPerSqm === null ? "" : "만원",
      note: describeChange(stats.rentChangeRate, "%", basisNote),
      good: false,
    },
    {
      label: "최근 폐업",
      value: stats.recentClosures,
      unit: "곳",
      note: `${stats.closurePeriodMonths}개월 · 골목`,
      good: false,
    },
  ];

  return (
    <section className={styles.card} aria-label="임대 시세">
      <div className={styles.head}>
        <h2 className={styles.title}>{stats.regionName} 임대 시세</h2>
        <Label>{stats.quarter}</Label>
      </div>
      <dl className={styles.stats}>
        {items.map((item) => (
          <div key={item.label} className={styles.stat}>
            <dt className={styles.label}>{item.label}</dt>
            <dd className={styles.value}>
              <span className="font-display">{item.value}</span>
              <span className={styles.unit}>{item.unit}</span>
            </dd>
            <dd className={`${styles.note} ${item.good ? styles.good : ""}`}>
              {item.note}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default RentStatsCard;
