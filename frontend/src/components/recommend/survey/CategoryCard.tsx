import type { CategoryOption } from "../../../types/survey";
import styles from "./CategoryCard.module.css";
import SelectionCheck from "./SelectionCheck";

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
        className="sr-only"
        name={name}
        value={option.value}
        checked={checked}
        onChange={() => onSelect(option.value)}
      />
      <span className={styles.top}>
        <span className={`font-display ${styles.code}`}>{option.value}</span>
        <SelectionCheck checked={checked} />
      </span>
      <span className={styles.label}>{option.label}</span>
    </label>
  );
}

export default CategoryCard;
