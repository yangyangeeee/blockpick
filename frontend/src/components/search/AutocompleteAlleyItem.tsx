import { Link } from "react-router";
import { toAlleyDetailPath } from "../../routes/paths";
import type { SearchAlley } from "../../types/search";
import AlleyPhoto from "../alley/AlleyPhoto";
import HighlightedText from "./HighlightedText";
import styles from "./SearchItem.module.css";

interface AutocompleteAlleyItemProps {
  alley: SearchAlley;
  query: string;
}

function AutocompleteAlleyItem({ alley, query }: AutocompleteAlleyItemProps) {
  return (
    <li>
      <Link className={styles.row} to={toAlleyDetailPath(alley.alleyId)}>
        <AlleyPhoto photoUrl={alley.photoUrl} alt="" size="mini" />
        <span className={styles.text}>
          <span className={styles.name}>
            <HighlightedText text={alley.name} query={query} />
          </span>
          <span className={styles.meta}>{alley.address}</span>
        </span>
        <span className={`font-display ${styles.miniScore}`}>
          {alley.score}
          <span className="sr-only">점</span>
        </span>
      </Link>
    </li>
  );
}

export default AutocompleteAlleyItem;
