import { useRef } from "react";
import iconChevronDown from "../../assets/icons/icon-chevron-down.svg";
import useDropdown from "../../hooks/useDropdown";
import type { DropdownOption } from "../../hooks/useDropdown";
import MaskIcon from "../MaskIcon";
import DropdownMenu from "./DropdownMenu";
import styles from "./Dropdown.module.css";

interface DropdownCompactProps<T extends string> {
  label: string;
  value: T;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
}

function DropdownCompact<T extends string>({
  label,
  value,
  options,
  onChange,
}: DropdownCompactProps<T>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdown = useDropdown({
    options,
    value,
    onChange,
    rootRef,
    triggerRef,
  });
  const selected = options.find((option) => option.value === value);

  return (
    <div ref={rootRef} className={styles.anchor}>
      <button
        {...dropdown.triggerProps}
        ref={triggerRef}
        className={`${styles.compact} ${dropdown.isOpen ? styles.open : ""}`}
        aria-label={`${label}: ${selected?.label ?? ""}`}
      >
        {selected?.label}
        <MaskIcon src={iconChevronDown} size={14} className={styles.chevron} />
      </button>
      {dropdown.isOpen && (
        <DropdownMenu
          id={dropdown.listboxId}
          options={options}
          value={value}
          activeIndex={dropdown.activeIndex}
          align="end"
          optionId={dropdown.optionId}
          onActiveChange={dropdown.setActiveIndex}
          onSelect={dropdown.select}
        />
      )}
    </div>
  );
}

export default DropdownCompact;
