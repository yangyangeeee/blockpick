import { Link, useLocation } from "react-router";
import iconAlleyActive from "../../assets/icons/icon-alley-active.svg";
import iconAlley from "../../assets/icons/icon-alley.svg";
import iconHomeActive from "../../assets/icons/icon-home-active.svg";
import iconHome from "../../assets/icons/icon-home.svg";
import iconMyActive from "../../assets/icons/icon-my-active.svg";
import iconMy from "../../assets/icons/icon-my.svg";
import iconSaveActive from "../../assets/icons/icon-save-active.svg";
import iconSave from "../../assets/icons/icon-save.svg";
import { ROUTE_PATHS } from "../../routes/paths";
import styles from "./TabBar.module.css";

interface TabItem {
  label: string;
  to: string;
  icon: string;
  activeIcon: string;
  activePaths: string[];
}

const TAB_ITEMS: TabItem[] = [
  {
    label: "홈",
    to: ROUTE_PATHS.home,
    icon: iconHome,
    activeIcon: iconHomeActive,
    activePaths: [ROUTE_PATHS.home],
  },
  {
    label: "골목 추천",
    to: ROUTE_PATHS.survey,
    icon: iconAlley,
    activeIcon: iconAlleyActive,
    activePaths: [ROUTE_PATHS.survey, ROUTE_PATHS.results],
  },
  {
    label: "저장",
    to: ROUTE_PATHS.saved,
    icon: iconSave,
    activeIcon: iconSaveActive,
    activePaths: [ROUTE_PATHS.saved],
  },
  {
    label: "마이",
    to: ROUTE_PATHS.my,
    icon: iconMy,
    activeIcon: iconMyActive,
    activePaths: [ROUTE_PATHS.my],
  },
];

function TabBar() {
  const { pathname } = useLocation();

  return (
    <nav data-tab-bar className={styles.tabBar} aria-label="주요 메뉴">
      {TAB_ITEMS.map((tab) => {
        const isActive = tab.activePaths.some(
          (path) => pathname === path || pathname.startsWith(`${path}/`),
        );

        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`${styles.tab} ${isActive ? styles.active : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            <span className={styles.iconWrap}>
              <img
                src={isActive ? tab.activeIcon : tab.icon}
                width={24}
                height={24}
                alt=""
              />
            </span>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default TabBar;
