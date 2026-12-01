import styles from "./AlleyLocationMap.module.css";

function AlleyLocationMap() {
  return (
    <div className={styles.map} aria-hidden="true">
      <span className={`${styles.road} ${styles.mainStreet}`} />
      <span className={`${styles.road} ${styles.avenue}`} />
      <span className={`${styles.road} ${styles.diagonal}`} />
      <span className={`${styles.road} ${styles.sideStreet}`} />
      <span className={`${styles.road} ${styles.alleyway}`} />
      <span className={`${styles.road} ${styles.backStreet}`} />
      <span className={styles.area} />
      <span className={styles.pin} />
    </div>
  );
}

export default AlleyLocationMap;
