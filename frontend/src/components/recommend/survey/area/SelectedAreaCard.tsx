import type { Area } from "../../../../types/area";
import { formatAreaName } from "../../../../utils/area";
import styles from "./SelectedAreaCard.module.css";

interface SelectedAreaCardProps {
  area: Area;
  onChange: () => void;
}

function SelectedAreaCard({ area, onChange }: SelectedAreaCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.map} aria-hidden="true">
        <span className={`${styles.road} ${styles.roadHorizontal}`} />
        <span className={`${styles.road} ${styles.roadVerticalWide}`} />
        <span className={`${styles.road} ${styles.roadDiagonal}`} />
        <span className={`${styles.road} ${styles.roadVerticalThin}`} />
        <span className={styles.highlight} />
      </div>
      <div className={styles.info}>
        <div className={styles.text}>
          <p className={styles.name}>{formatAreaName(area)}</p>
          <p className={styles.count}>분석 가능한 골목 {area.alleyCount}곳</p>
        </div>
        <button
          type="button"
          className={styles.changeButton}
          onClick={onChange}
        >
          변경
        </button>
      </div>
    </div>
  );
}

export default SelectedAreaCard;
