import { useRef } from "react";
import type { FormEvent } from "react";
import iconBack from "../../assets/icons/icon-back.svg";
import iconClear from "../../assets/icons/icon-clear.svg";
import iconSearchActive from "../../assets/icons/icon-search-active.svg";
import iconSearchMuted from "../../assets/icons/icon-search-muted.svg";
import { SEARCH_PLACEHOLDER } from "../../constants/search";
import useGoBack from "../../hooks/useGoBack";
import styles from "./SearchBar.module.css";

interface SearchBarProps {
  value: string;
  autoFocus: boolean;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
}

function SearchBar({ value, autoFocus, onChange, onSubmit }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const goBack = useGoBack();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!value.trim()) return;
    inputRef.current?.blur();
    onSubmit(value.trim());
  };

  const handleClear = () => {
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <header className={styles.bar}>
      <button
        type="button"
        className={styles.backButton}
        aria-label="뒤로 가기"
        onClick={goBack}
      >
        <img src={iconBack} width={22} height={22} alt="" />
      </button>
      <form className={styles.field} role="search" onSubmit={handleSubmit}>
        <img
          className={styles.iconActive}
          src={iconSearchActive}
          width={16}
          height={16}
          alt=""
        />
        <img
          className={styles.iconMuted}
          src={iconSearchMuted}
          width={16}
          height={16}
          alt=""
        />
        <input
          ref={inputRef}
          className={styles.input}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={SEARCH_PLACEHOLDER}
          aria-label="골목, 동네, 업종 검색"
          enterKeyHint="search"
          autoComplete="off"
          autoFocus={autoFocus}
        />
        {value && (
          <button
            type="button"
            className={styles.clearButton}
            onClick={handleClear}
            aria-label="검색어 지우기"
          >
            <img src={iconClear} width={9} height={9} alt="" />
          </button>
        )}
      </form>
    </header>
  );
}

export default SearchBar;
