import type { RealEstateAgent } from "../../types/space";
import { toKakaoMapSearchLink } from "../../utils/space";
import Skeleton from "../Skeleton";
import actionStyles from "./SmallAction.module.css";
import styles from "./AgentList.module.css";

const ROW_PLACEHOLDER_COUNT = 3;

type AgentsState =
  | { status: "loading" }
  | { status: "success"; agents: RealEstateAgent[] }
  | { status: "error" };

interface AgentListProps {
  state: AgentsState;
  alleyName: string;
  onRetry: () => void;
}

function AgentRow({ agent }: { agent: RealEstateAgent }) {
  return (
    <li className={styles.row}>
      <div className={styles.text}>
        <p className={styles.name}>{agent.name}</p>
        <p className={styles.meta}>
          {agent.distanceMeters}m · {agent.roadName}
        </p>
      </div>
      <a
        className={actionStyles.action}
        href={agent.placeUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={`${agent.name} 지도 열기`}
      >
        지도
      </a>
      {agent.phone && (
        <a
          className={actionStyles.action}
          href={`tel:${agent.phone}`}
          aria-label={`${agent.name}에 전화하기`}
        >
          전화
        </a>
      )}
    </li>
  );
}

function AgentList({ state, alleyName, onRetry }: AgentListProps) {
  return (
    <section className={styles.section} aria-labelledby="agents-title">
      <div className={styles.head}>
        <h2 id="agents-title" className={styles.title}>
          주변 중개사무소
        </h2>
        {state.status === "success" && state.agents.length > 0 && (
          <p className={styles.count}>{state.agents.length}곳 · 가까운 순</p>
        )}
      </div>

      {state.status === "loading" && (
        <div className={styles.list} role="status">
          <span className="sr-only">중개사무소를 불러오는 중이에요</span>
          {Array.from({ length: ROW_PLACEHOLDER_COUNT }, (_, index) => (
            <div key={index} className={styles.row}>
              <div className={styles.text}>
                <Skeleton width={160} height={14} />
                <Skeleton width={100} height={12} />
              </div>
              <Skeleton width={48} height={34} />
              <Skeleton width={48} height={34} />
            </div>
          ))}
        </div>
      )}

      {state.status === "error" && (
        <div className={styles.error} role="alert">
          <p className={styles.errorTitle}>중개사무소를 불러오지 못했어요</p>
          <p className={styles.errorText}>
            잠시 후 다시 시도하거나 카카오맵에서 직접 찾아보세요.
          </p>
          <div className={styles.errorActions}>
            <button
              type="button"
              className={actionStyles.action}
              onClick={onRetry}
            >
              다시 시도
            </button>
            <a
              className={actionStyles.action}
              href={toKakaoMapSearchLink(`${alleyName} 부동산`)}
              target="_blank"
              rel="noreferrer"
            >
              카카오맵에서 찾기 ›
            </a>
          </div>
        </div>
      )}

      {state.status === "success" && (
        <>
          <ul className={styles.list}>
            {state.agents.map((agent) => (
              <AgentRow key={agent.id} agent={agent} />
            ))}
          </ul>
          <p className={styles.source}>
            중개사무소 정보: 카카오 로컬 · 전화·지도는 외부 앱으로 열려요
          </p>
        </>
      )}
    </section>
  );
}

export default AgentList;
