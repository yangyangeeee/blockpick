import { CONFIRM_COPY } from "../../../constants/survey";
import type { SurveyAnswers } from "../../../types/survey";
import { summarizeAnswers } from "../../../utils/survey";
import QuestionHeader from "./QuestionHeader";
import styles from "./SurveyConfirm.module.css";

interface SurveyConfirmProps {
  answers: SurveyAnswers;
  onEdit: (step: number) => void;
}

function SurveyConfirm({ answers, onEdit }: SurveyConfirmProps) {
  return (
    <>
      <QuestionHeader {...CONFIRM_COPY} />
      <ul className={styles.list}>
        {summarizeAnswers(answers).map(({ step, label, value }) => (
          <li key={step} className={styles.item}>
            <span className={`font-display ${styles.number}`}>Q{step}</span>
            <span className={styles.text}>
              <span className={styles.label}>{label}</span>
              <span className={styles.value}>{value}</span>
            </span>
            <button
              type="button"
              className={styles.editButton}
              onClick={() => onEdit(step)}
              aria-label={`${label} 수정`}
            >
              수정
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

export default SurveyConfirm;
