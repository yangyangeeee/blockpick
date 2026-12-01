import iconSearchMuted from "../../../../assets/icons/icon-search-muted.svg";
import { AREA_SEARCH_PLACEHOLDER } from "../../../../constants/areas";
import styles from "./AreaSearchTrigger.module.css";

interface AreaSearchTriggerProps {
  onOpen: () => void;
}

function AreaSearchTrigger({ onOpen }: AreaSearchTriggerProps) {
  return (
    <button type="button" className={styles.trigger} onClick={onOpen}>
      <img src={iconSearchMuted} width={18} height={18} alt="" />
      <span className={styles.placeholder}>{AREA_SEARCH_PLACEHOLDER}</span>
    </button>
  );
}

export default AreaSearchTrigger;
