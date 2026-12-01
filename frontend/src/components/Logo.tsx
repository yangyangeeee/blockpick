import logoSymbol from "../assets/logo/logo-symbol.svg";
import styles from "./Logo.module.css";

function Logo() {
  return (
    <span className={styles.lockup} aria-label="BlockPick">
      <img src={logoSymbol} width={22} height={22} alt="" />
      <span className={styles.wordmark} aria-hidden="true">
        Bl
        <span className={styles.blockO} />
        ck P<span className={styles.pickedI}>ı</span>ck
      </span>
    </span>
  );
}

export default Logo;
