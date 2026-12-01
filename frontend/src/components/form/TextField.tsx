import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import styles from "./TextField.module.css";

export type FieldStatus = "default" | "success" | "error";

interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange"
> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  status?: FieldStatus;
  message?: string;
  trailing?: ReactNode;
}

function TextField({
  label,
  value,
  onChange,
  status = "default",
  message,
  trailing,
  ...inputProps
}: TextFieldProps) {
  const inputId = useId();
  const messageId = useId();

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <div className={`${styles.box} ${styles[status]}`}>
        <input
          {...inputProps}
          id={inputId}
          className={styles.input}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={status === "error"}
          aria-describedby={message ? messageId : undefined}
        />
        {trailing}
        {status === "success" && (
          <span className={styles.successMark} aria-hidden="true" />
        )}
      </div>
      {message && (
        <p id={messageId} className={`${styles.message} ${styles[status]}`}>
          {message}
        </p>
      )}
    </div>
  );
}

export default TextField;
