import styles from "./ComingSoon.module.css";

interface ComingSoonProps {
  title: string;
}

// 아직 구현 전인 화면 자리 표시
function ComingSoon({ title }: ComingSoonProps) {
  return (
    <section className={styles.comingSoon}>
      <p className={`font-display ${styles.badge}`}>COMING SOON</p>
      <h2 className={styles.title}>{title}</h2>
    </section>
  );
}

export default ComingSoon;
