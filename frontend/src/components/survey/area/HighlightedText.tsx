import { splitByQuery } from "../../../utils/area";
import styles from "./HighlightedText.module.css";

interface HighlightedTextProps {
  text: string;
  query: string;
}

function HighlightedText({ text, query }: HighlightedTextProps) {
  return (
    <>
      {splitByQuery(text, query).map((part, index) =>
        part.matched ? (
          <mark key={index} className={styles.match}>
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}

export default HighlightedText;
