import logoSymbol from "../assets/logo/logo-symbol.svg";
import styles from "./Logo.module.css";

type LogoSize = "default" | "large";

const SYMBOL_SIZES: Record<LogoSize, number> = {
  default: 22,
  large: 29.76,
};

interface LogoProps {
  size?: LogoSize;
}

function Logo({ size = "default" }: LogoProps) {
  return (
    <span
      className={`${styles.lockup} ${size === "large" ? styles.large : ""}`}
      aria-label="BlockPick"
    >
      <img
        src={logoSymbol}
        width={SYMBOL_SIZES[size]}
        height={SYMBOL_SIZES[size]}
        alt=""
      />
      <span className={styles.wordmark} aria-hidden="true">
        Bl
        <span className={styles.blockO} />
        ck P<span className={styles.pickedI}>ı</span>ck
      </span>
    </span>
  );
}

export default Logo;
