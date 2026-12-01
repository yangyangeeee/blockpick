import { useNavigate } from "react-router";
import { toSurveyConfirmPath } from "../../../routes/paths";
import type { Recommendation } from "../../../types/recommendation";
import { buildConditionTags } from "../../../utils/survey";
import Button from "../../Button";
import EmptyPanel from "../../EmptyPanel";
import Tag from "../../Tag";
import styles from "./NoMatchResult.module.css";

interface NoMatchResultProps {
  recommendation: Recommendation;
}

function NoMatchResult({ recommendation }: NoMatchResultProps) {
  const navigate = useNavigate();
  const suggestions = recommendation.suggestions ?? [];

  return (
    <div className={styles.noMatch}>
      <ul className={styles.tags} aria-label="추천 조건">
        {buildConditionTags(recommendation.conditions).map((tag) => (
          <li key={tag}>
            <Tag>{tag}</Tag>
          </li>
        ))}
      </ul>
      <EmptyPanel
        eyebrow="NO MATCH"
        title={"조건에 맞는 골목을\n찾지 못했어요"}
        description={
          "예산 안에서 임대료를 맞출 수 있는 골목이 없어요.\n조건을 조금 넓혀 보면 찾을 수 있어요"
        }
      >
        {suggestions.length > 0 && (
          <dl className={styles.suggestions}>
            {suggestions.map(({ label, count }) => (
              <div key={label} className={styles.suggestion}>
                <dt>{label}</dt>
                <dd className="font-display">{count}곳</dd>
              </div>
            ))}
          </dl>
        )}
      </EmptyPanel>
      <Button arrow onClick={() => navigate(toSurveyConfirmPath())}>
        조건 다시 입력하기
      </Button>
    </div>
  );
}

export default NoMatchResult;
