import type { CSSProperties } from "react";
import { DAY_LABELS } from "../../constants/alley";
import type { DailyFootTraffic } from "../../types/alley";
import { isWeekend } from "../../utils/alley";
import { formatCount, formatPeopleParts } from "../../utils/format";
import styles from "./FootTrafficChart.module.css";

interface FootTrafficChartProps {
  daily: DailyFootTraffic[];
}

function FootTrafficChart({ daily }: FootTrafficChartProps) {
  const maxCount = Math.max(...daily.map((d) => d.count), 1);

  return (
    <ol className={styles.chart}>
      {daily.map(({ day, count }, index) => {
        const weekend = isWeekend(day);
        const people = formatPeopleParts(count);
        const barStyle = {
          height: `${(count / maxCount) * 100}%`,
          "--bar-index": index,
        } as CSSProperties;

        return (
          <li
            key={day}
            className={`${styles.column} ${weekend ? styles.weekend : ""}`}
          >
            <span className="sr-only">
              {`${DAY_LABELS[day]}요일 ${people.value}${people.unit}`}
            </span>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.bar} style={barStyle}>
                {weekend && (
                  <span className={`font-display ${styles.value}`}>
                    {formatCount(count)}
                  </span>
                )}
              </span>
            </span>
            <span className={styles.day} aria-hidden="true">
              {DAY_LABELS[day]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default FootTrafficChart;
