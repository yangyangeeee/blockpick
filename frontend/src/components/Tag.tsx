import type { ButtonHTMLAttributes } from "react";
import styles from "./Tag.module.css";

type TagProps = ButtonHTMLAttributes<HTMLButtonElement>;

function Tag({ className, type = "button", ...rest }: TagProps) {
  const classNames = [styles.tag, className].filter(Boolean).join(" ");
  return <button type={type} className={classNames} {...rest} />;
}

export default Tag;
