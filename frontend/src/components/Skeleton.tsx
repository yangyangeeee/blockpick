import styles from "./Skeleton.module.css";

interface SkeletonProps {
  width: number | string;
  height: number;
  className?: string;
}

function Skeleton({ width, height, className }: SkeletonProps) {
  return (
    <span
      className={[styles.skeleton, className].filter(Boolean).join(" ")}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
