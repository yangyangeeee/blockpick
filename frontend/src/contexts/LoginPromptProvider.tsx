import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import logoSymbol from "../assets/logo/logo-symbol.svg";
import BottomSheet from "../components/BottomSheet";
import Button from "../components/Button";
import { ROUTE_PATHS, toLoginPath } from "../routes/paths";
import { clearPendingSave, writePendingSave } from "../storage/pendingSave";
import type { PendingSave } from "../storage/pendingSave";
import styles from "./LoginPromptProvider.module.css";
import { LoginPromptContext } from "./loginPromptContext";

interface LoginPromptProviderProps {
  children: ReactNode;
}

function LoginPromptProvider({ children }: LoginPromptProviderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [target, setTarget] = useState<PendingSave | null>(null);

  const requestLoginToSave = useCallback((next: PendingSave) => {
    clearPendingSave();
    setTarget(next);
  }, []);

  const goWithPendingSave = (path: string) => {
    if (target) writePendingSave(target);
    setTarget(null);
    navigate(path);
  };

  const handleDismiss = () => setTarget(null);

  return (
    <LoginPromptContext.Provider value={requestLoginToSave}>
      {children}
      <BottomSheet
        open={target !== null}
        title={"골목을 저장하려면\n로그인이 필요해요"}
        onClose={handleDismiss}
        leading={
          <img
            className={styles.symbol}
            src={logoSymbol}
            width={36}
            height={36}
            alt=""
          />
        }
      >
        <p className={styles.description}>
          지금 보던 &apos;{target?.name}&apos;는 로그인 후 바로 저장돼요.
        </p>
        <div className={styles.actions}>
          <Button
            arrow
            onClick={() =>
              goWithPendingSave(
                toLoginPath(location.pathname + location.search),
              )
            }
          >
            로그인하고 저장하기
          </Button>
          <Button
            variant="secondary"
            onClick={() => goWithPendingSave(ROUTE_PATHS.signup)}
          >
            회원가입
          </Button>
          <button
            type="button"
            className={styles.later}
            onClick={handleDismiss}
          >
            다음에 할게요
          </button>
        </div>
      </BottomSheet>
    </LoginPromptContext.Provider>
  );
}

export default LoginPromptProvider;
