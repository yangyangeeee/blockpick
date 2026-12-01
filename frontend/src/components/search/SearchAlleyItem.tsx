import { Link } from "react-router";
import { toAlleyDetailPath } from "../../routes/paths";
import type { SearchAlley } from "../../types/search";
import AlleyPhoto from "../alley/AlleyPhoto";
import HighlightedText from "./HighlightedText";
import styles from "./SearchItem.module.css";

interface SearchAlleyItemProps {
  alley: SearchAlley;
  query: string;
}

function SearchAlleyItem({ alley, query }: SearchAlleyItemProps) {
  return (
    <li className={styles.resultItem}>
      <Link className={styles.resultRow} to={toAlleyDetailPath(alley.alleyId)}>
        <AlleyPhoto photoUrl={alley.photoUrl} alt="" size="result" />
        <span className={styles.resultText}>
          <span className={styles.resultName}>
            <HighlightedText text={alley.name} query={query} />
          </span>
          <span className={styles.meta}>{alley.address}</span>
          <span className={styles.tags}>
            {alley.tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {tag}
              </span>
            ))}
          </span>
        </span>
        <span className={`font-display ${styles.score}`}>
          <span className={styles.scoreValue}>{alley.score}</span>
          <span className={styles.scoreMax} aria-hidden="true">
            /100
          </span>
          <span className="sr-only">점</span>
        </span>
      </Link>
    </li>
  );
}

export default SearchAlleyItem;
