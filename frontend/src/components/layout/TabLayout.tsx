import { Outlet } from "react-router";
import TabBar from "./TabBar";
import styles from "./TabLayout.module.css";

function TabLayout() {
  return (
    <div className={styles.layout}>
      <Outlet />
      <TabBar />
    </div>
  );
}

export default TabLayout;
