import { useRef } from "react";
import iconClear from "../../../../assets/icons/icon-clear.svg";
import iconSearchActive from "../../../../assets/icons/icon-search-active.svg";
import { AREA_SEARCH_PLACEHOLDER } from "../../../../constants/areas";
import styles from "./AreaSearchField.module.css";

interface AreaSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
}

function AreaSearchField({ value, onChange }: AreaSearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <div className={styles.field}>
      <img src={iconSearchActive} width={18} height={18} alt="" />
      <input
        ref={inputRef}
        className={styles.input}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={AREA_SEARCH_PLACEHOLDER}
        aria-label="지역 검색"
        enterKeyHint="search"
        autoComplete="off"
        autoFocus
      />
      {value && (
        <button
          type="button"
          className={styles.clearButton}
          onClick={handleClear}
          aria-label="검색어 지우기"
        >
          <img src={iconClear} width={10} height={10} alt="" />
        </button>
      )}
    </div>
  );
}

export default AreaSearchField;
