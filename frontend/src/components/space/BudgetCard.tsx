import type { BudgetEstimate } from "../../types/space";
import actionStyles from "./SmallAction.module.css";
import styles from "./BudgetCard.module.css";

interface BudgetCardProps {
  estimate: BudgetEstimate | null;
  rentPerSqm: number | null;
  onEnterConditions: () => void;
}

function BudgetCard({
  estimate,
  rentPerSqm,
  onEnterConditions,
}: BudgetCardProps) {
  if (!estimate) {
    return (
      <div className={styles.prompt}>
        <p className={styles.promptText}>
          조건을 입력하면 내 예산으로 얻을 수 있는 면적을 알려 드려요
        </p>
        <button
          type="button"
          className={actionStyles.action}
          onClick={onEnterConditions}
        >
          조건 입력하기 ›
        </button>
      </div>
    );
  }

  return (
    <div className={styles.estimate}>
      <p className={styles.caption}>
        내 예산 월 {estimate.monthlyBudget}만 원이면
      </p>
      <p className={styles.value}>
        1층 약
        <span className={`font-display ${styles.area}`}>
          {estimate.areaSqm}
        </span>
        ㎡ ({estimate.pyeong}평)
      </p>
      <p className={styles.basis}>
        상권 평균 ㎡당 {rentPerSqm}만 원 기준 추정 · 관리비 제외
      </p>
    </div>
  );
}

export default BudgetCard;
