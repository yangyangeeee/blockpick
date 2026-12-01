import styles from "./EmptySearchResult.module.css";

interface EmptySearchResultProps {
  query: string;
}

function EmptySearchResult({ query }: EmptySearchResultProps) {
  return (
    <div className={styles.empty} role="status">
      <span className={styles.icon} aria-hidden="true">
        <span className={styles.iconBlock} />
        <span className={styles.iconPicked} />
      </span>
      <p className={styles.title}>'{query.trim()}'에 맞는 골목이 없어요</p>
      <p className={styles.description}>
        지금은 서울 지역만 분석할 수 있어요.
        <br />
        다른 지역은 순서대로 추가할 예정이에요.
      </p>
    </div>
  );
}

export default EmptySearchResult;
