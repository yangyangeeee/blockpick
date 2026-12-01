import Skeleton from "../Skeleton";
import styles from "./HomeSkeleton.module.css";

const LIST_PLACEHOLDER_COUNT = 2;

function HomeSkeleton() {
  return (
    <div className={styles.skeleton} role="status">
      <span className="sr-only">이번 주 골목을 불러오는 중이에요</span>
      <Skeleton width={120} height={20} />
      <Skeleton width={240} height={32} className={styles.title} />
      <Skeleton width={180} height={32} className={styles.titleLine} />
      <Skeleton width={260} height={14} className={styles.description} />
      <Skeleton width="100%" height={300} className={styles.feature} />
      <Skeleton width={200} height={22} className={styles.featureName} />
      <div className={styles.list}>
        {Array.from({ length: LIST_PLACEHOLDER_COUNT }, (_, index) => (
          <div key={index} className={styles.row}>
            <Skeleton width={56} height={56} />
            <div className={styles.rowText}>
              <Skeleton width={160} height={14} />
              <Skeleton width={100} height={12} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HomeSkeleton;
