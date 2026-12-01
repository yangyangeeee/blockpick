import type { OperationTypeOption } from "../../../types/survey";
import styles from "./OperationTypeCard.module.css";

interface OperationTypeCardProps {
  option: OperationTypeOption;
  name: string;
  checked: boolean;
  onSelect: () => void;
}

function OperationTypeCard({
  option,
  name,
  checked,
  onSelect,
}: OperationTypeCardProps) {
  return (
    <label className={`${styles.card} ${checked ? styles.selected : ""}`}>
      <input
        type="radio"
        className="sr-only"
        name={name}
        value={option.value}
        checked={checked}
        onChange={onSelect}
      />
      <span className={styles.text}>
        <span className={styles.label}>{option.label}</span>
        <span className={styles.description}>{option.description}</span>
      </span>
      <span className={`font-display ${styles.period}`} aria-hidden="true">
        {option.period}
      </span>
      <span className="sr-only">{option.periodLabel}</span>
    </label>
  );
}

export default OperationTypeCard;
