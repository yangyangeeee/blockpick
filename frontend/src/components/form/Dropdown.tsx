import { useId, useRef } from "react";
import iconChevronDown from "../../assets/icons/icon-chevron-down.svg";
import useDropdown from "../../hooks/useDropdown";
import type { DropdownOption } from "../../hooks/useDropdown";
import MaskIcon from "../MaskIcon";
import DropdownMenu from "./DropdownMenu";
import styles from "./Dropdown.module.css";

const DEFAULT_PLACEHOLDER = "선택해 주세요";

interface DropdownProps<T extends string> {
  label: string;
  value: T | null;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  status?: "default" | "error";
  message?: string;
}

function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  placeholder = DEFAULT_PLACEHOLDER,
  disabled = false,
  status = "default",
  message,
}: DropdownProps<T>) {
  const labelId = useId();
  const valueId = useId();
  const messageId = useId();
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

  const fieldClass = [
    styles.field,
    dropdown.isOpen && styles.open,
    selected && styles.filled,
    status === "error" && styles.error,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={rootRef}
      className={`${styles.dropdown} ${disabled ? styles.disabled : ""}`}
    >
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <div className={styles.anchor}>
        <button
          {...dropdown.triggerProps}
          ref={triggerRef}
          className={fieldClass}
          disabled={disabled}
          aria-labelledby={`${labelId} ${valueId}`}
          aria-invalid={status === "error"}
          aria-describedby={message ? messageId : undefined}
        >
          <span id={valueId} className={styles.value}>
            {selected?.label ?? placeholder}
          </span>
          <MaskIcon
            src={iconChevronDown}
            size={18}
            className={styles.chevron}
          />
        </button>
        {dropdown.isOpen && (
          <DropdownMenu
            id={dropdown.listboxId}
            options={options}
            value={value}
            activeIndex={dropdown.activeIndex}
            align="stretch"
            optionId={dropdown.optionId}
            onActiveChange={dropdown.setActiveIndex}
            onSelect={dropdown.select}
          />
        )}
      </div>
      {message && (
        <p
          id={messageId}
          className={`${styles.message} ${status === "error" ? styles.errorMessage : ""}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default Dropdown;
