import { BUDGET_OPTIONS } from "../../../constants/survey";
import type { Budget } from "../../../types/survey";
import styles from "./BudgetStep.module.css";
import Option from "./Option";

interface BudgetStepProps {
  value: Budget | null;
  onChange: (value: Budget) => void;
  labelledBy: string;
}

function BudgetStep({ value, onChange, labelledBy }: BudgetStepProps) {
  return (
    <div className={styles.list} role="radiogroup" aria-labelledby={labelledBy}>
      {BUDGET_OPTIONS.map((option) => (
        <Option
          key={option.value}
          name="budget"
          value={option.value}
          label={option.label}
          checked={value === option.value}
          onChange={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}

export default BudgetStep;
