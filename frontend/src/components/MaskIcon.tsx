import type { CSSProperties } from "react";
import styles from "./MaskIcon.module.css";

interface MaskIconProps {
  src: string;
  size: number;
  className?: string;
}

function MaskIcon({ src, size, className }: MaskIconProps) {
  const style = {
    "--icon": `url("${src}")`,
    width: size,
    height: size,
  } as CSSProperties;

  return (
    <span
      className={[styles.icon, className].filter(Boolean).join(" ")}
      style={style}
      aria-hidden="true"
    />
  );
}

export default MaskIcon;
