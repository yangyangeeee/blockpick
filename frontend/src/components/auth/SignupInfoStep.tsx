import { useState } from "react";
import type { FormEvent } from "react";
import { checkEmailAvailable } from "../../api/auth";
import { NICKNAME_MAX_LENGTH, NICKNAME_MIN_LENGTH } from "../../constants/auth";
import type { SignupInfo } from "../../types/auth";
import {
  isSignupInfoComplete,
  isValidEmail,
  isValidNickname,
  isValidPassword,
} from "../../utils/authValidation";
import Button from "../Button";
import TextField from "../form/TextField";
import type { FieldStatus } from "../form/TextField";
import AuthStepHeader from "./AuthStepHeader";
import styles from "./SignupStep.module.css";

type InfoField = Exclude<keyof SignupInfo, "checkedEmail">;

interface FieldFeedback {
  status: FieldStatus;
  message?: string;
}

const PASSWORD_RULE = "영문, 숫자, 특수문자를 포함해 8자 이상";

interface SignupInfoStepProps {
  info: SignupInfo;
  onChange: (info: SignupInfo) => void;
  onNext: () => void;
}

function SignupInfoStep({ info, onChange, onNext }: SignupInfoStepProps) {
  const [touched, setTouched] = useState<Set<InfoField>>(new Set());
  const [takenEmail, setTakenEmail] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const email = info.email.trim();
  const isEmailChecked = info.checkedEmail === email;

  const updateField = (field: InfoField, value: string) => {
    onChange({ ...info, [field]: value });
  };

  const markTouched = (field: InfoField) =>
    setTouched((prev) => new Set(prev).add(field));

  const handleCheckEmail = async () => {
    setIsChecking(true);
    const available = await checkEmailAvailable(email);
    setIsChecking(false);
    setTakenEmail(available ? null : email);
    if (available) onChange({ ...info, checkedEmail: email });
  };

  const emailFeedback = (): FieldFeedback => {
    if (isEmailChecked) {
      return { status: "success", message: "사용할 수 있는 이메일이에요" };
    }
    if (takenEmail === email) {
      return { status: "error", message: "이미 가입된 이메일이에요" };
    }
    if (touched.has("email") && email && !isValidEmail(email)) {
      return { status: "error", message: "이메일 형식을 확인해 주세요" };
    }
    return { status: "default" };
  };

  const passwordFeedback = (): FieldFeedback => {
    const invalid = touched.has("password") && !isValidPassword(info.password);
    return { status: invalid ? "error" : "default", message: PASSWORD_RULE };
  };

  const confirmFeedback = (): FieldFeedback => {
    if (!info.passwordConfirm) return { status: "default" };
    return info.passwordConfirm === info.password
      ? { status: "success", message: "비밀번호가 일치해요" }
      : { status: "error", message: "비밀번호가 일치하지 않아요" };
  };

  const nicknameFeedback = (): FieldFeedback => {
    if (touched.has("nickname") && !isValidNickname(info.nickname)) {
      return {
        status: "error",
        message: `닉네임은 ${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자로 정해 주세요`,
      };
    }
    return { status: "default" };
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isSignupInfoComplete(info)) onNext();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <AuthStepHeader
        step={1}
        title={"BlockPick에서\n사용할 정보를 알려주세요"}
      />
      <div className={styles.fields}>
        <TextField
          label="이메일"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={info.email}
          onChange={(value) => updateField("email", value)}
          onBlur={() => markTouched("email")}
          {...emailFeedback()}
          trailing={
            !isEmailChecked && (
              <button
                type="button"
                className={styles.inlineButton}
                onClick={handleCheckEmail}
                disabled={!isValidEmail(email) || isChecking}
              >
                중복 확인
              </button>
            )
          }
        />
        <TextField
          label="비밀번호"
          type="password"
          autoComplete="new-password"
          value={info.password}
          onChange={(value) => updateField("password", value)}
          onBlur={() => markTouched("password")}
          {...passwordFeedback()}
        />
        <TextField
          label="비밀번호 확인"
          type="password"
          autoComplete="new-password"
          value={info.passwordConfirm}
          onChange={(value) => updateField("passwordConfirm", value)}
          {...confirmFeedback()}
        />
        <TextField
          label="닉네임"
          autoComplete="nickname"
          placeholder={`창업할 때 쓸 이름 (${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자)`}
          maxLength={NICKNAME_MAX_LENGTH}
          value={info.nickname}
          onChange={(value) => updateField("nickname", value)}
          onBlur={() => markTouched("nickname")}
          {...nicknameFeedback()}
        />
      </div>
      <Button
        type="submit"
        arrow
        className={styles.submit}
        disabled={!isSignupInfoComplete(info)}
      >
        다음
      </Button>
    </form>
  );
}

export default SignupInfoStep;
