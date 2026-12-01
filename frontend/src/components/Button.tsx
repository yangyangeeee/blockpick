import type { ButtonHTMLAttributes } from "react";
import iconArrowAccent from "../assets/icons/icon-arrow-accent.svg";
import iconArrowDark from "../assets/icons/icon-arrow-dark.svg";
import iconArrowLight from "../assets/icons/icon-arrow-light.svg";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "secondary" | "danger" | "outline";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  arrow?: boolean;
}

const ARROW_ICONS: Record<ButtonVariant, string> = {
  primary: iconArrowDark,
  secondary: iconArrowLight,
  danger: iconArrowLight,
  outline: iconArrowAccent,
};

function Button({
  variant = "primary",
  arrow = false,
  className,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const classNames = [
    styles.button,
    styles[variant],
    arrow && styles.withArrow,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classNames} {...rest}>
      {children}
      {arrow && (
        <img src={ARROW_ICONS[variant]} width={20} height={20} alt="" />
      )}
    </button>
  );
}

export default Button;
