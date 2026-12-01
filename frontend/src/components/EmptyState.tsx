import { useNavigate } from "react-router";
import { ROUTE_PATHS } from "../routes/paths";
import Button from "./Button";
import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  title: string;
  description: string;
}

function EmptyState({ title, description }: EmptyStateProps) {
  const navigate = useNavigate();

  return (
    <div className={styles.empty}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      <Button arrow onClick={() => navigate(ROUTE_PATHS.survey)}>
        골목 추천 받기
      </Button>
    </div>
  );
}

export default EmptyState;
