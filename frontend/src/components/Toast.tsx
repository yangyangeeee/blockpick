import type { ToastOptions } from "../contexts/toastContext";
import styles from "./Toast.module.css";

interface ToastProps {
  toast: (ToastOptions & { id: number }) | null;
  onAction: () => void;
}

function Toast({ toast, onAction }: ToastProps) {
  return (
    <div className={styles.region} role="status">
      {toast && (
        <div
          key={toast.id}
          className={`${styles.toast} ${toast.action ? styles.withAction : ""}`}
        >
          <span
            className={`${styles.mark} ${toast.type === "error" ? styles.error : ""}`}
            aria-hidden="true"
          />
          <p className={styles.message}>{toast.message}</p>
          {toast.action && (
            <button type="button" className={styles.action} onClick={onAction}>
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default Toast;
