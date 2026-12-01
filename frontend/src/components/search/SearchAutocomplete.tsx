import {
  AUTOCOMPLETE_ALLEY_LIMIT,
  AUTOCOMPLETE_AREA_LIMIT,
} from "../../constants/search";
import type { SearchResult } from "../../types/search";
import AreaResultItem from "./AreaResultItem";
import AutocompleteAlleyItem from "./AutocompleteAlleyItem";
import styles from "./SearchAutocomplete.module.css";

interface SearchAutocompleteProps {
  query: string;
  result: SearchResult;
}

function SearchAutocomplete({ query, result }: SearchAutocompleteProps) {
  const alleys = result.alleys.slice(0, AUTOCOMPLETE_ALLEY_LIMIT);
  const areas = result.areas.slice(0, AUTOCOMPLETE_AREA_LIMIT);

  if (alleys.length === 0 && areas.length === 0) {
    return (
      <p className={styles.noMatch} role="status">
        일치하는 골목·지역이 없어요. 검색 버튼을 누르면 전체에서 찾아요.
      </p>
    );
  }

  return (
    <div className={styles.autocomplete}>
      {alleys.length > 0 && (
        <section className={styles.group}>
          <h2 className={`font-display ${styles.label}`}>골목</h2>
          <ul className={styles.list}>
            {alleys.map((alley) => (
              <AutocompleteAlleyItem
                key={alley.alleyId}
                alley={alley}
                query={query}
              />
            ))}
          </ul>
        </section>
      )}
      {areas.length > 0 && (
        <section className={styles.group}>
          <h2 className={`font-display ${styles.label}`}>지역</h2>
          <ul className={styles.list}>
            {areas.map((area) => (
              <AreaResultItem key={area.id} area={area} query={query} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default SearchAutocomplete;
