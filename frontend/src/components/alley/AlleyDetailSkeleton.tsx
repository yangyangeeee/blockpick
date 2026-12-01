import Skeleton from "../Skeleton";
import styles from "./AlleyDetailSkeleton.module.css";

const METRIC_PLACEHOLDER_COUNT = 4;

function AlleyDetailSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">골목 정보를 불러오는 중이에요</span>
      <Skeleton width="100%" height={320} className={styles.hero} />
      <div className={styles.body}>
        <Skeleton width={140} height={14} />
        <div className={styles.heading}>
          <Skeleton width={200} height={30} />
          <Skeleton width={64} height={30} />
        </div>
        <Skeleton width="100%" height={14} className={styles.description} />
        <Skeleton width={240} height={14} className={styles.descriptionLine} />
        <div className={styles.metrics}>
          {Array.from({ length: METRIC_PLACEHOLDER_COUNT }, (_, index) => (
            <Skeleton key={index} width="100%" height={72} />
          ))}
        </div>
        <Skeleton width="100%" height={120} className={styles.chart} />
      </div>
    </div>
  );
}

export default AlleyDetailSkeleton;
