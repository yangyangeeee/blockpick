import Skeleton from "../../Skeleton";
import styles from "./ResultsSkeleton.module.css";

const TAG_WIDTHS = [44, 72, 52, 64];
const OTHER_PLACEHOLDER_COUNT = 3;

function ResultsSkeleton() {
  return (
    <div className={styles.skeleton} role="status">
      <span className="sr-only">추천 결과를 불러오는 중이에요</span>
      <Skeleton width={110} height={20} />
      <Skeleton width={220} height={28} className={styles.title} />
      <Skeleton width={160} height={28} className={styles.titleLine} />
      <div className={styles.tags}>
        {TAG_WIDTHS.map((width) => (
          <Skeleton key={width} width={width} height={26} />
        ))}
      </div>
      <Skeleton width="100%" height={210} className={styles.photo} />
      <div className={styles.heading}>
        <Skeleton width={180} height={24} />
        <Skeleton width={60} height={24} />
      </div>
      <Skeleton width="100%" height={88} className={styles.reason} />
      <div className={styles.others}>
        {Array.from({ length: OTHER_PLACEHOLDER_COUNT }, (_, index) => (
          <Skeleton
            key={index}
            width="100%"
            height={52}
            className={styles.other}
          />
        ))}
      </div>
    </div>
  );
}

export default ResultsSkeleton;
