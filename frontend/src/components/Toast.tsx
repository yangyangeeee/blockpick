import styles from "./Toast.module.css";

interface ToastProps {
  message: string;
}

function Toast({ message }: ToastProps) {
  return (
    <div className={styles.region} role="status">
      {message && (
        <p key={message} className={styles.toast}>
          {message}
        </p>
      )}
    </div>
  );
}

export default Toast;
