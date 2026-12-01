import { Link } from "react-router";
import iconMenu from "../../assets/icons/icon-menu.svg";
import iconSearch from "../../assets/icons/icon-search.svg";
import { ROUTE_PATHS } from "../../routes/paths";
import Logo from "../Logo";
import styles from "./TopBar.module.css";

function TopBarMain() {
  return (
    <header className={`${styles.topBar} ${styles.main}`}>
      <Link to={ROUTE_PATHS.home}>
        <Logo />
      </Link>
      <div className={styles.actions}>
        <Link
          to={ROUTE_PATHS.search}
          className={styles.iconButton}
          aria-label="검색"
        >
          <img src={iconSearch} width={24} height={24} alt="" />
        </Link>
        <button type="button" className={styles.iconButton} aria-label="메뉴">
          <img src={iconMenu} width={24} height={24} alt="" />
        </button>
      </div>
    </header>
  );
}

export default TopBarMain;
