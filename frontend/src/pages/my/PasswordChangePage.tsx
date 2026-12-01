import { useState } from "react";
import type { FormEvent } from "react";
import { changePassword } from "../../api/me";
import Button from "../../components/Button";
import TextField from "../../components/form/TextField";
import TopBarBack from "../../components/layout/TopBarBack";
import useToast from "../../hooks/useToast";
import { isValidPassword } from "../../utils/authValidation";
import {
  getConfirmFeedback,
  getNewPasswordFeedback,
} from "../../utils/passwordFeedback";
import type { FieldFeedback } from "../../utils/passwordFeedback";
import styles from "./PasswordChangePage.module.css";

const CHANGED_NOTICE = "비밀번호를 바꿨어요";

const EMPTY_FORM = { current: "", next: "", confirm: "" };

function PasswordChangePage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [isNextTouched, setIsNextTouched] = useState(false);
  const [isCurrentWrong, setIsCurrentWrong] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const showToast = useToast();

  const isSameAsCurrent = form.next !== "" && form.next === form.current;
  const canSubmit =
    form.current !== "" &&
    isValidPassword(form.next) &&
    !isSameAsCurrent &&
    form.next === form.confirm &&
    !isSubmitting;

  const nextFeedback = (): FieldFeedback => {
    if (isSameAsCurrent) {
      return { status: "error", message: "지금 비밀번호와 다르게 정해 주세요" };
    }
    return getNewPasswordFeedback(form.next, isNextTouched);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      await changePassword(form.current, form.next);
      setForm(EMPTY_FORM);
      setIsNextTouched(false);
      showToast(CHANGED_NOTICE);
    } catch {
      setIsCurrentWrong(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <TopBarBack title="비밀번호 변경" />
      <main>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h1 className={styles.title}>새 비밀번호를{"\n"}설정해 주세요</h1>
          <div className={styles.fields}>
            <TextField
              label="현재 비밀번호"
              type="password"
              autoComplete="current-password"
              value={form.current}
              onChange={(current) => {
                setForm({ ...form, current });
                setIsCurrentWrong(false);
              }}
              status={isCurrentWrong ? "error" : "default"}
              message={
                isCurrentWrong ? "현재 비밀번호가 맞지 않아요" : undefined
              }
            />
            <TextField
              label="새 비밀번호"
              type="password"
              autoComplete="new-password"
              value={form.next}
              onChange={(next) => setForm({ ...form, next })}
              onBlur={() => setIsNextTouched(true)}
              {...nextFeedback()}
            />
            <TextField
              label="새 비밀번호 확인"
              type="password"
              autoComplete="new-password"
              value={form.confirm}
              onChange={(confirm) => setForm({ ...form, confirm })}
              {...getConfirmFeedback(form.next, form.confirm)}
            />
          </div>
          <Button
            type="submit"
            arrow
            className={styles.submit}
            disabled={!canSubmit}
          >
            변경하기
          </Button>
        </form>
      </main>
    </>
  );
}

export default PasswordChangePage;
