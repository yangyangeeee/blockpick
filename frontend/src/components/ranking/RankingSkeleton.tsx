import Skeleton from "../Skeleton";
import styles from "./RankingSkeleton.module.css";

const ROW_PLACEHOLDER_COUNT = 6;

function RankingSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">순위를 불러오는 중이에요</span>
      {Array.from({ length: ROW_PLACEHOLDER_COUNT }, (_, index) => (
        <div key={index} className={styles.row}>
          <Skeleton width={22} height={14} />
          <Skeleton width={44} height={44} />
          <div className={styles.text}>
            <Skeleton width={140} height={14} />
            <Skeleton width={60} height={11} />
          </div>
          <Skeleton width={28} height={15} />
        </div>
      ))}
    </div>
  );
}

export default RankingSkeleton;
