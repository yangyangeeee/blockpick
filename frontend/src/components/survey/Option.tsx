import styles from "./Option.module.css";
import SelectionCheck from "./SelectionCheck";

interface OptionProps {
  type?: "radio" | "checkbox";
  name: string;
  value: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}

function Option({
  type = "radio",
  name,
  value,
  label,
  checked,
  onChange,
}: OptionProps) {
  return (
    <label className={`${styles.option} ${checked ? styles.selected : ""}`}>
      <input
        type={type}
        className="sr-only"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
      />
      <span className={styles.label}>{label}</span>
      <SelectionCheck checked={checked} />
    </label>
  );
}

export default Option;
