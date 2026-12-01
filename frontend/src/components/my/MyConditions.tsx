import { Link } from "react-router";
import { ROUTE_PATHS, toSurveyConfirmPath } from "../../routes/paths";
import type { SurveyAnswers } from "../../types/survey";
import { summarizeMyConditions } from "../../utils/survey";
import styles from "./MyConditions.module.css";

interface MyConditionsProps {
  conditions: SurveyAnswers | null;
}

function MyConditions({ conditions }: MyConditionsProps) {
  return (
    <section>
      <div className={styles.header}>
        <h2 className={styles.title}>내 창업 조건</h2>
        <Link
          className={styles.action}
          to={conditions ? toSurveyConfirmPath() : ROUTE_PATHS.survey}
          aria-label={conditions ? "내 창업 조건 수정" : "내 창업 조건 입력"}
        >
          {conditions ? "수정" : "입력하기"}
        </Link>
      </div>
      {conditions ? (
        <dl className={styles.rows}>
          {summarizeMyConditions(conditions).map(({ label, value }) => (
            <div key={label} className={styles.row}>
              <dt className={styles.label}>{label}</dt>
              <dd className={styles.value}>{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.empty}>
          아직 입력한 조건이 없어요. 조건을 입력하면 맞는 골목을 찾아드릴게요.
        </p>
      )}
    </section>
  );
}

export default MyConditions;
