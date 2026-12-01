import { useEffect, useId, useState } from "react";
import type { KeyboardEvent, RefObject } from "react";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface UseDropdownParams<T extends string> {
  options: readonly DropdownOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  rootRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

function useDropdown<T extends string>({
  options,
  value,
  onChange,
  rootRef,
  triggerRef,
}: UseDropdownParams<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listboxId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [isOpen, rootRef]);

  const open = () => {
    const selectedIndex = options.findIndex((o) => o.value === value);
    setActiveIndex(Math.max(selectedIndex, 0));
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);

  const toggle = () => (isOpen ? close() : open());

  const select = (next: T) => {
    onChange(next);
    close();
    triggerRef.current?.focus();
  };

  const moveActive = (step: number) =>
    setActiveIndex((index) =>
      Math.min(Math.max(index + step, 0), options.length - 1),
    );

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!isOpen) open();
        else moveActive(event.key === "ArrowDown" ? 1 : -1);
        break;
      case "Home":
      case "End":
        if (!isOpen) return;
        event.preventDefault();
        setActiveIndex(event.key === "Home" ? 0 : options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (isOpen && options[activeIndex]) select(options[activeIndex].value);
        else open();
        break;
      case "Escape":
        if (!isOpen) return;
        event.preventDefault();
        event.stopPropagation();
        close();
        break;
      case "Tab":
        close();
        break;
    }
  };

  const optionId = (index: number) => `${listboxId}-option-${index}`;

  return {
    isOpen,
    activeIndex,
    setActiveIndex,
    listboxId,
    optionId,
    toggle,
    select,
    handleKeyDown,
    triggerProps: {
      type: "button" as const,
      role: "combobox",
      "aria-haspopup": "listbox" as const,
      "aria-expanded": isOpen,
      "aria-controls": listboxId,
      "aria-activedescendant":
        isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined,
      onClick: toggle,
      onKeyDown: handleKeyDown,
    },
  };
}

export default useDropdown;
