import { CATEGORY_OPTIONS } from "../../../constants/survey";
import type { Category } from "../../../types/survey";
import CategoryCard from "./CategoryCard";
import styles from "./CategoryStep.module.css";

interface CategoryStepProps {
  value: Category | null;
  onChange: (value: Category) => void;
  labelledBy: string;
}

function CategoryStep({ value, onChange, labelledBy }: CategoryStepProps) {
  return (
    <div className={styles.grid} role="radiogroup" aria-labelledby={labelledBy}>
      {CATEGORY_OPTIONS.map((option) => (
        <CategoryCard
          key={option.value}
          option={option}
          name="category"
          checked={value === option.value}
          onSelect={onChange}
        />
      ))}
    </div>
  );
}

export default CategoryStep;
