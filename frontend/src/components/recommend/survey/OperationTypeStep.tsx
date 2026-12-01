import { OPERATION_TYPE_OPTIONS } from "../../../constants/survey";
import type { OperationType } from "../../../types/survey";
import OperationTypeCard from "./OperationTypeCard";
import styles from "./OperationTypeStep.module.css";

interface OperationTypeStepProps {
  value: OperationType | null;
  onChange: (value: OperationType) => void;
  labelledBy: string;
}

function OperationTypeStep({
  value,
  onChange,
  labelledBy,
}: OperationTypeStepProps) {
  return (
    <div className={styles.list} role="radiogroup" aria-labelledby={labelledBy}>
      {OPERATION_TYPE_OPTIONS.map((option) => (
        <OperationTypeCard
          key={option.value}
          option={option}
          name="operationType"
          checked={value === option.value}
          onSelect={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}

export default OperationTypeStep;
