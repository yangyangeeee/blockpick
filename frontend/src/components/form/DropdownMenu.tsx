import iconCheckAccent from "../../assets/icons/icon-check-accent.svg";
import type { DropdownOption } from "../../hooks/useDropdown";
import styles from "./Dropdown.module.css";

interface DropdownMenuProps<T extends string> {
  id: string;
  options: readonly DropdownOption<T>[];
  value: T | null;
  activeIndex: number;
  align: "stretch" | "end";
  optionId: (index: number) => string;
  onActiveChange: (index: number) => void;
  onSelect: (value: T) => void;
}

function DropdownMenu<T extends string>({
  id,
  options,
  value,
  activeIndex,
  align,
  optionId,
  onActiveChange,
  onSelect,
}: DropdownMenuProps<T>) {
  return (
    <ul
      id={id}
      role="listbox"
      className={`${styles.menu} ${align === "end" ? styles.menuEnd : ""}`}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <li
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={selected}
            className={`${styles.option} ${index === activeIndex ? styles.active : ""}`}
            onPointerEnter={() => onActiveChange(index)}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => onSelect(option.value)}
          >
            {option.label}
            {selected && (
              <img src={iconCheckAccent} width={18} height={18} alt="" />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default DropdownMenu;
