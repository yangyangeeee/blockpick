import Skeleton from "../../Skeleton";
import useAlleySafety from "../../../hooks/useAlleySafety";
import type {
  AlleySafety,
  SafetyFacility,
  UnavailableSafetyInfo,
} from "../../../types/alley";
import { formatIsoAsDots } from "../../../utils/format";
import SafetyFacilityCard from "./SafetyFacilityCard";
import styles from "./AlleySafetySection.module.css";

const SOURCE_SUMMARY = "국토안전관리원·행정안전부 공개 데이터";
const DEFAULT_RADIUS_M = 500;
const FACILITY_SKELETON_HEIGHT = 240;

interface AlleySafetySectionProps {
  alleyId: string;
}

function AlleySafetySection({ alleyId }: AlleySafetySectionProps) {
  const state = useAlleySafety(alleyId);
  const radiusM =
    state.status === "success" ? state.safety.radiusM : DEFAULT_RADIUS_M;

  return (
    <section
      className={styles.section}
      aria-labelledby="alley-safety-title"
      aria-busy={state.status === "loading"}
    >
      <div className={styles.header}>
        <h2 id="alley-safety-title" className={styles.title}>
          골목 안전 정보
        </h2>
        <p className={styles.radius}>반경 {radiusM.toLocaleString("ko-KR")}m</p>
      </div>

      {state.status === "loading" && (
        <Skeleton
          width="100%"
          height={FACILITY_SKELETON_HEIGHT}
          className={styles.skeleton}
        />
      )}
      {state.status === "error" && (
        <p className={styles.message}>안전 정보를 불러오지 못했어요</p>
      )}
      {state.status === "success" && <SafetyContent safety={state.safety} />}
    </section>
  );
}

function SafetyContent({ safety }: { safety: AlleySafety }) {
  const { radiusM, baseDate, facilities, unavailable } = safety;

  return (
    <>
      <p className={styles.basis}>
        {SOURCE_SUMMARY} · {formatIsoAsDots(baseDate)} 기준
      </p>
      {facilities.length > 0 ? (
        <div className={styles.facilities}>
          {facilities.map((facility) => (
            <SafetyFacilityCard
              key={facility.moisFacilityCode}
              facility={facility}
            />
          ))}
        </div>
      ) : (
        <p className={styles.message}>
          반경 {radiusM.toLocaleString("ko-KR")}m 안에 공개된 시장 안전점검
          정보가 없어요
        </p>
      )}
      <UnavailableList items={unavailable} />
      <p className={styles.source}>출처: {buildSourceText(facilities)}</p>
    </>
  );
}

function UnavailableList({ items }: { items: UnavailableSafetyInfo[] }) {
  if (items.length === 0) return null;

  return (
    <div className={styles.unavailable}>
      <h3 className={styles.unavailableTitle}>
        아직 골목 단위로 볼 수 없는 정보
      </h3>
      <dl className={styles.unavailableList}>
        {items.map(({ label, reason }) => (
          <div key={label} className={styles.unavailableRow}>
            <dt>{label}</dt>
            <dd className={styles.unavailableReason}>{reason}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function buildSourceText(facilities: SafetyFacility[]): string {
  const withCodes = (name: string, codes: string[]) =>
    codes.length > 0 ? `${name}(${codes.join(", ")})` : name;
  const moisCodes = facilities.map(
    (facility) => `시설 key ${facility.moisFacilityCode}`,
  );
  const kalisCodes = facilities.map((facility) => facility.kalisFacilityNo);
  return `${withCodes("행정안전부 국가안전정보 통합공개", moisCodes)} · ${withCodes("국토안전관리원 시설물대장", kalisCodes)}`;
}

export default AlleySafetySection;
