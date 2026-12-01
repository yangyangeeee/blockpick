import type { ReactNode } from "react";
import BottomSheet from "./BottomSheet";
import Button from "./Button";
import styles from "./ConfirmSheet.module.css";

interface ConfirmSheetProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
}

function ConfirmSheet({
  open,
  title,
  description,
  confirmLabel,
  confirmDisabled = false,
  onConfirm,
  onClose,
  children,
}: ConfirmSheetProps) {
  return (
    <BottomSheet open={open} title={title} onClose={onClose}>
      <p className={styles.description}>{description}</p>
      {children}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          취소
        </Button>
        <Button
          variant="danger"
          className={styles.confirm}
          disabled={confirmDisabled}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </BottomSheet>
  );
}

export default ConfirmSheet;
