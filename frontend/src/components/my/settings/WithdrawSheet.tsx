import { useState } from "react";
import ConfirmSheet from "../../ConfirmSheet";
import SelectionCheck from "../../recommend/survey/SelectionCheck";
import styles from "./WithdrawSheet.module.css";

interface WithdrawSheetProps {
  open: boolean;
  savedCount: number;
  recommendationCount: number;
  inquiryCount: number;
  onConfirm: () => void;
  onClose: () => void;
}

function WithdrawSheet({
  open,
  savedCount,
  recommendationCount,
  inquiryCount,
  onConfirm,
  onClose,
}: WithdrawSheetProps) {
  const [acknowledged, setAcknowledged] = useState(false);

  const handleClose = () => {
    setAcknowledged(false);
    onClose();
  };

  const losses = [
    { label: "저장한 골목", value: `${savedCount}개` },
    { label: "추천 기록", value: `${recommendationCount}건` },
    { label: "공간 문의 내역", value: `${inquiryCount}건` },
  ];

  return (
    <ConfirmSheet
      open={open}
      title="정말 탈퇴하시겠어요?"
      description="탈퇴하면 아래 정보가 모두 삭제되고 되돌릴 수 없어요."
      confirmLabel="탈퇴하기"
      confirmDisabled={!acknowledged}
      onConfirm={onConfirm}
      onClose={handleClose}
    >
      <dl className={styles.losses}>
        {losses.map(({ label, value }) => (
          <div key={label} className={styles.loss}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <label className={styles.acknowledge}>
        <input
          type="checkbox"
          className="sr-only"
          checked={acknowledged}
          onChange={(event) => setAcknowledged(event.target.checked)}
        />
        <SelectionCheck checked={acknowledged} />
        안내 내용을 모두 확인했어요
      </label>
    </ConfirmSheet>
  );
}

export default WithdrawSheet;
