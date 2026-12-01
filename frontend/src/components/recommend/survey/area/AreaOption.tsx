import type { RecommendedArea } from "../../../../types/area";
import SelectionCheck from "../SelectionCheck";
import styles from "./AreaOption.module.css";

interface AreaOptionProps {
  recommended: RecommendedArea;
  name: string;
  checked: boolean;
  onSelect: () => void;
}

function AreaOption({ recommended, name, checked, onSelect }: AreaOptionProps) {
  const { area, highlights } = recommended;

  return (
    <label className={`${styles.option} ${checked ? styles.selected : ""}`}>
      <input
        type="radio"
        className="sr-only"
        name={name}
        value={area.id}
        checked={checked}
        onChange={onSelect}
      />
      <span className={styles.text}>
        <span className={styles.name}>{area.name}</span>
        <span className={styles.highlights}>{highlights}</span>
      </span>
      <SelectionCheck checked={checked} />
    </label>
  );
}

export default AreaOption;
