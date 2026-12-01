import type { ButtonHTMLAttributes } from "react";
import styles from "./Tag.module.css";

type TagProps = ButtonHTMLAttributes<HTMLButtonElement>;

function Tag({
  className,
  type = "button",
  onClick,
  children,
  ...rest
}: TagProps) {
  if (!onClick) {
    const classNames = [styles.tag, className].filter(Boolean).join(" ");
    return <span className={classNames}>{children}</span>;
  }

  const classNames = [styles.tag, styles.interactive, className]
    .filter(Boolean)
    .join(" ");
  return (
    <button type={type} className={classNames} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}

export default Tag;
