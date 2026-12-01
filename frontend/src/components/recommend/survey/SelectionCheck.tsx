import iconCheck from "../../../assets/icons/icon-check.svg";
import styles from "./SelectionCheck.module.css";

interface SelectionCheckProps {
  checked: boolean;
  size?: "default" | "large";
}

function SelectionCheck({ checked, size = "default" }: SelectionCheckProps) {
  return (
    <span
      className={`${styles.box} ${checked ? styles.checked : ""} ${size === "large" ? styles.large : ""}`}
      aria-hidden="true"
    >
      <img
        className={styles.icon}
        src={iconCheck}
        width={18}
        height={18}
        alt=""
      />
    </span>
  );
}

export default SelectionCheck;
