import { useNavigate } from "react-router";
import Button from "../components/Button";
import StatusLayout from "../components/StatusLayout";
import TopBarMain from "../components/layout/TopBarMain";
import { ROUTE_PATHS } from "../routes/paths";
import styles from "./NotFoundPage.module.css";

function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <>
      <TopBarMain />
      <main className={styles.body}>
        <StatusLayout
          actions={
            <Button
              arrow
              onClick={() => navigate(ROUTE_PATHS.home, { replace: true })}
            >
              홈으로 가기
            </Button>
          }
        >
          <div className={styles.message}>
            <p className={`font-display ${styles.code}`} aria-hidden="true">
              404
            </p>
            <h1 className={styles.title}>페이지를 찾을 수 없어요</h1>
            <p className={styles.description}>
              주소를 다시 확인하거나{"\n"}홈에서 다시 시작해 주세요
            </p>
          </div>
        </StatusLayout>
      </main>
    </>
  );
}

export default NotFoundPage;
