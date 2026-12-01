import type { FieldStatus } from "../components/form/TextField";
import { isValidPassword } from "./authValidation";

export const PASSWORD_RULE = "영문, 숫자, 특수문자를 포함해 8자 이상";

export interface FieldFeedback {
  status: FieldStatus;
  message?: string;
}

export function getNewPasswordFeedback(
  password: string,
  isTouched: boolean,
): FieldFeedback {
  const invalid = isTouched && !isValidPassword(password);
  return { status: invalid ? "error" : "default", message: PASSWORD_RULE };
}

export function getConfirmFeedback(
  password: string,
  confirm: string,
): FieldFeedback {
  if (!confirm) return { status: "default" };
  return confirm === password
    ? { status: "success", message: "비밀번호가 일치해요" }
    : { status: "error", message: "비밀번호가 일치하지 않아요" };
}
