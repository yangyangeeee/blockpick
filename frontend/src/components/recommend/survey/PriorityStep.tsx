import { useState } from "react";
import { MAX_PRIORITIES, PRIORITY_OPTIONS } from "../../../constants/survey";
import type { Priority } from "../../../types/survey";
import Option from "./Option";
import styles from "./PriorityStep.module.css";

interface PriorityStepProps {
  value: Priority[];
  onChange: (value: Priority[]) => void;
  labelledBy: string;
}

const LIMIT_MESSAGE = `최대 ${MAX_PRIORITIES}개까지 고를 수 있어요`;

function PriorityStep({ value, onChange, labelledBy }: PriorityStepProps) {
  const [limitHitCount, setLimitHitCount] = useState(0);

  const toggle = (priority: Priority) => {
    const isSelected = value.includes(priority);
    if (!isSelected && value.length >= MAX_PRIORITIES) {
      setLimitHitCount((count) => count + 1);
      return;
    }
    setLimitHitCount(0);
    onChange(
      isSelected
        ? value.filter((selected) => selected !== priority)
        : [...value, priority],
    );
  };

  const hasSelection = value.length > 0;

  return (
    <div className={styles.step}>
      <p
        key={limitHitCount}
        className={`${styles.counter} ${limitHitCount > 0 ? styles.shake : ""}`}
      >
        <span
          className={`font-display ${styles.count} ${hasSelection ? styles.countActive : ""}`}
        >
          {value.length}
        </span>
        <span className={styles.total}>/ {MAX_PRIORITIES} 선택됨</span>
      </p>
      <p className="sr-only" aria-live="polite">
        {limitHitCount > 0 ? LIMIT_MESSAGE : ""}
      </p>

      <div className={styles.list} role="group" aria-labelledby={labelledBy}>
        {PRIORITY_OPTIONS.map((option) => (
          <Option
            key={option.value}
            type="checkbox"
            name="priorities"
            value={option.value}
            label={`${option.label} · ${option.description}`}
            checked={value.includes(option.value)}
            onChange={() => toggle(option.value)}
          />
        ))}
      </div>
    </div>
  );
}

export default PriorityStep;
