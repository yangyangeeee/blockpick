import { useState } from "react";
import type { FormEvent } from "react";
import { TERMS } from "../../constants/auth";
import type { Agreements, TermKey } from "../../types/auth";
import { hasRequiredAgreements } from "../../utils/authValidation";
import BottomSheet from "../BottomSheet";
import Button from "../Button";
import SelectionCheck from "../recommend/survey/SelectionCheck";
import AuthStepHeader from "./AuthStepHeader";
import styles from "./SignupStep.module.css";

interface SignupTermsStepProps {
  agreements: Agreements;
  isSubmitting: boolean;
  errorMessage: string | null;
  onChange: (agreements: Agreements) => void;
  onSubmit: () => void;
}

function SignupTermsStep({
  agreements,
  isSubmitting,
  errorMessage,
  onChange,
  onSubmit,
}: SignupTermsStepProps) {
  const [openTerm, setOpenTerm] = useState<TermKey | null>(null);
  const allAgreed = TERMS.every((term) => agreements[term.key]);
  const viewingTerm = TERMS.find((term) => term.key === openTerm);

  const toggleAll = () => {
    const next = Object.fromEntries(
      TERMS.map((term) => [term.key, !allAgreed]),
    ) as Agreements;
    onChange(next);
  };

  const toggleTerm = (key: TermKey) =>
    onChange({ ...agreements, [key]: !agreements[key] });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (hasRequiredAgreements(agreements)) onSubmit();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <AuthStepHeader
        step={2}
        title={"서비스 이용을 위해\n약관에 동의해 주세요"}
      />

      <label className={`${styles.agreeAll} ${allAgreed ? styles.agreed : ""}`}>
        <input
          type="checkbox"
          className="sr-only"
          checked={allAgreed}
          onChange={toggleAll}
        />
        <SelectionCheck checked={allAgreed} size="large" />
        <span className={styles.agreeAllLabel}>전체 동의하기</span>
      </label>

      <ul className={styles.terms}>
        {TERMS.map((term) => (
          <li key={term.key} className={styles.term}>
            <label className={styles.termLabel}>
              <input
                type="checkbox"
                className="sr-only"
                checked={agreements[term.key]}
                onChange={() => toggleTerm(term.key)}
              />
              <SelectionCheck checked={agreements[term.key]} />
              <span className={styles.termText}>
                <span
                  className={`${styles.badge} ${term.required ? styles.required : ""}`}
                >
                  {term.required ? "필수" : "선택"}
                </span>
                <span className={styles.termName}>{term.label}</span>
              </span>
            </label>
            <button
              type="button"
              className={styles.viewButton}
              onClick={() => setOpenTerm(term.key)}
              aria-label={`${term.label} 보기`}
            >
              보기
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.footer}>
        {errorMessage ? (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        ) : (
          <p className={styles.hint}>
            선택 항목은 동의하지 않아도 가입할 수 있어요
          </p>
        )}
        <Button
          type="submit"
          arrow
          disabled={!hasRequiredAgreements(agreements) || isSubmitting}
        >
          가입 완료
        </Button>
      </div>

      <BottomSheet
        open={viewingTerm !== undefined}
        title={viewingTerm?.label ?? ""}
        onClose={() => setOpenTerm(null)}
      >
        <p className={styles.sheetBody}>{viewingTerm?.body}</p>
        <Button onClick={() => setOpenTerm(null)}>확인</Button>
      </BottomSheet>
    </form>
  );
}

export default SignupTermsStep;
