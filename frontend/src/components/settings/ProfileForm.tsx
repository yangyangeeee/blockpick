import { useState } from "react";
import type { FormEvent } from "react";
import { NICKNAME_MAX_LENGTH, NICKNAME_MIN_LENGTH } from "../../constants/auth";
import { STARTUP_STAGES } from "../../constants/settings";
import { CATEGORY_OPTIONS } from "../../constants/survey";
import type { ProfileUpdate } from "../../types/user";
import { getInitials, isValidNickname } from "../../utils/authValidation";
import Button from "../Button";
import SelectField from "../form/SelectField";
import TextField from "../form/TextField";
import styles from "./ProfileForm.module.css";

const NO_CATEGORY = "";

const CATEGORY_SELECT_OPTIONS = [
  { value: NO_CATEGORY, label: "선택 안 함" },
  ...CATEGORY_OPTIONS.map(({ value, label }) => ({ value, label })),
];

interface ProfileFormProps {
  initial: ProfileUpdate;
  isSaving: boolean;
  onPhotoClick: () => void;
  onSubmit: (update: ProfileUpdate) => void;
}

function isSameProfile(a: ProfileUpdate, b: ProfileUpdate): boolean {
  return (
    a.nickname.trim() === b.nickname.trim() &&
    a.category === b.category &&
    a.stage === b.stage
  );
}

function ProfileForm({
  initial,
  isSaving,
  onPhotoClick,
  onSubmit,
}: ProfileFormProps) {
  const [form, setForm] = useState(initial);
  const nicknameValid = isValidNickname(form.nickname);
  const canSave = nicknameValid && !isSameProfile(form, initial) && !isSaving;

  const handleCategoryChange = (value: string) => {
    const option = CATEGORY_OPTIONS.find((o) => o.value === value);
    setForm({ ...form, category: option?.value ?? null });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (canSave) onSubmit(form);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.avatarArea}>
        <span className={`font-display ${styles.avatar}`} aria-hidden="true">
          {getInitials(form.nickname)}
        </span>
        <button
          type="button"
          className={styles.photoButton}
          onClick={onPhotoClick}
        >
          사진 변경
        </button>
      </div>

      <div className={styles.fields}>
        <TextField
          label="닉네임"
          autoComplete="nickname"
          maxLength={NICKNAME_MAX_LENGTH}
          value={form.nickname}
          onChange={(nickname) => setForm({ ...form, nickname })}
          status={nicknameValid ? "success" : "error"}
          message={
            nicknameValid
              ? "사용할 수 있는 닉네임이에요"
              : `닉네임은 ${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자로 정해 주세요`
          }
        />
        <SelectField
          label="관심 업종"
          value={form.category ?? NO_CATEGORY}
          options={CATEGORY_SELECT_OPTIONS}
          onChange={handleCategoryChange}
        />
        <fieldset className={styles.stageGroup}>
          <legend className={styles.legend}>창업 단계</legend>
          <div className={styles.stages}>
            {STARTUP_STAGES.map((stage) => (
              <label key={stage.value} className={styles.stage}>
                <input
                  type="radio"
                  name="stage"
                  className="sr-only"
                  checked={form.stage === stage.value}
                  onChange={() => setForm({ ...form, stage: stage.value })}
                />
                {stage.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <Button type="submit" arrow className={styles.submit} disabled={!canSave}>
        저장하기
      </Button>
    </form>
  );
}

export default ProfileForm;
