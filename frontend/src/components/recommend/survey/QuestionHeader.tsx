import styles from "./QuestionHeader.module.css";

interface QuestionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  titleId?: string;
}

function QuestionHeader({
  eyebrow,
  title,
  description,
  titleId,
}: QuestionHeaderProps) {
  return (
    <header className={styles.header}>
      <p className={`font-display ${styles.eyebrow}`}>{eyebrow}</p>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {description && <p className={styles.description}>{description}</p>}
    </header>
  );
}

export default QuestionHeader;
