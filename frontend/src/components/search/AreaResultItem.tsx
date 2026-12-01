import { Link } from "react-router";
import iconPin from "../../assets/icons/icon-pin.svg";
import { toSurveyWithAreaPath } from "../../routes/paths";
import type { Area } from "../../types/area";
import HighlightedText from "./HighlightedText";
import styles from "./SearchItem.module.css";

interface AreaResultItemProps {
  area: Area;
  query: string;
}

function describeArea(area: Area): string {
  const district = area.kind === "DISTRICT" ? "자치구" : area.districtName;
  return `${district} · 골목 ${area.alleyCount}곳`;
}

function AreaResultItem({ area, query }: AreaResultItemProps) {
  return (
    <li>
      <Link className={styles.row} to={toSurveyWithAreaPath(area.id)}>
        <img src={iconPin} width={18} height={18} alt="" />
        <span className={styles.text}>
          <span className={styles.name}>
            <HighlightedText text={area.name} query={query} />
          </span>
          <span className={styles.meta}>{describeArea(area)}</span>
        </span>
      </Link>
    </li>
  );
}

export default AreaResultItem;
