import { useId } from "react";
import { RECOMMENDED_AREAS } from "../../../../constants/areas";
import type { Area } from "../../../../types/area";
import AreaOption from "./AreaOption";
import AreaSearchTrigger from "./AreaSearchTrigger";
import styles from "./AreaStep.module.css";
import SelectedAreaCard from "./SelectedAreaCard";

interface AreaStepProps {
  value: Area | null;
  onChange: (area: Area) => void;
  onOpenSearch: () => void;
}

function isRecommended(area: Area): boolean {
  return RECOMMENDED_AREAS.some(
    (recommended) => recommended.area.id === area.id,
  );
}

function AreaStep({ value, onChange, onOpenSearch }: AreaStepProps) {
  const listLabelId = useId();

  return (
    <div className={styles.step}>
      <AreaSearchTrigger onOpen={onOpenSearch} />

      {value && !isRecommended(value) ? (
        <section className={styles.selected}>
          <h3 className={styles.selectedLabel}>선택한 지역</h3>
          <SelectedAreaCard area={value} onChange={onOpenSearch} />
        </section>
      ) : (
        <section className={styles.recommended}>
          <h3 id={listLabelId} className={styles.recommendedLabel}>
            대학가 추천 지역
          </h3>
          <div
            className={styles.list}
            role="radiogroup"
            aria-labelledby={listLabelId}
          >
            {RECOMMENDED_AREAS.map((recommended) => (
              <AreaOption
                key={recommended.area.id}
                recommended={recommended}
                name="area"
                checked={value?.id === recommended.area.id}
                onSelect={() => onChange(recommended.area)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default AreaStep;
