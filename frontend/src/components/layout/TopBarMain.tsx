import { useId, useState } from "react";
import { Link } from "react-router";
import iconMenu from "../../assets/icons/icon-menu.svg";
import iconSearch from "../../assets/icons/icon-search.svg";
import useTimedNotice from "../../hooks/useTimedNotice";
import { ROUTE_PATHS } from "../../routes/paths";
import Logo from "../Logo";
import Toast from "../Toast";
import MenuDrawer from "./MenuDrawer";
import styles from "./TopBar.module.css";

function TopBarMain() {
  const drawerId = useId();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notice, showNotice] = useTimedNotice();

  return (
    <>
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
          <button
            type="button"
            className={styles.iconButton}
            aria-label="메뉴 열기"
            aria-haspopup="dialog"
            aria-expanded={isMenuOpen}
            aria-controls={drawerId}
            onClick={() => setIsMenuOpen(true)}
          >
            <img src={iconMenu} width={24} height={24} alt="" />
          </button>
        </div>
      </header>
      <MenuDrawer
        id={drawerId}
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onNotice={showNotice}
      />
      <Toast message={notice} />
    </>
  );
}

export default TopBarMain;
