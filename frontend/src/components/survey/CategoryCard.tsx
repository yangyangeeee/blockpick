import iconCheck from "../../assets/icons/icon-check.svg";
import type { CategoryOption } from "../../types/survey";
import styles from "./CategoryCard.module.css";

interface CategoryCardProps {
  option: CategoryOption;
  name: string;
  checked: boolean;
  onSelect: (value: CategoryOption["value"]) => void;
}

function CategoryCard({ option, name, checked, onSelect }: CategoryCardProps) {
  return (
    <label className={`${styles.card} ${checked ? styles.selected : ""}`}>
      <input
        type="radio"
        className={styles.input}
        name={name}
        value={option.value}
        checked={checked}
        onChange={() => onSelect(option.value)}
      />
      <span className={styles.top}>
        <span className={`font-display ${styles.code}`}>{option.value}</span>
        <span className={styles.check}>
          <img
            className={styles.checkIcon}
            src={iconCheck}
            width={18}
            height={18}
            alt=""
          />
        </span>
      </span>
      <span className={styles.label}>{option.label}</span>
    </label>
  );
}

export default CategoryCard;
