import type { CSSProperties } from "react";
import styles from "./MenuDrawer.module.css";

interface MenuIconProps {
  src: string;
}

function MenuIcon({ src }: MenuIconProps) {
  const style = { "--icon": `url("${src}")` } as CSSProperties;
  return <span className={styles.icon} style={style} aria-hidden="true" />;
}

export default MenuIcon;
