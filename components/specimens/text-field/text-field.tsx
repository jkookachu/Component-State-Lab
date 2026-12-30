import { useId, type ComponentPropsWithRef } from "react";
import styles from "./text-field.module.css";

export type TextFieldProps = ComponentPropsWithRef<"input"> & {
  label: string;
  helpText?: string;
  /** Marks the field invalid and says how to fix it. */
  errorText?: string;
  successText?: string;
  /** Shows a spinner while a value is checked. The field stays editable. */
  loading?: boolean;
  loadingText?: string;
};

type Message = { tone: "loading" | "error" | "success"; text: string };

const iconPaths: Record<Message["tone"], string> = {
  loading: "M8 1.5A6.5 6.5 0 1 0 14.5 8",
  error: "M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13zM8 4.75v3.5M8 11.1v.1",
  success: "M2.5 8.5 6.25 12.25 13.5 4.5",
};

export function TextField({
  label,
  helpText,
  errorText,
  successText,
  loading = false,
  loadingText = "Checking",
  id,
  className,
  "aria-describedby": describedBy,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helpId = `${inputId}-help`;
  const messageId = `${inputId}-message`;

  let message: Message | null = null;
  if (loading) message = { tone: "loading", text: loadingText };
  else if (errorText) message = { tone: "error", text: errorText };
  else if (successText) message = { tone: "success", text: successText };

  const descriptions = [
    describedBy,
    helpText && helpId,
    message && messageId,
  ].filter(Boolean);

  return (
    <div className={[styles.field, className].filter(Boolean).join(" ")}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      {helpText && (
        <p id={helpId} className={styles.help}>
          {helpText}
        </p>
      )}
      <input
        type="text"
        {...rest}
        id={inputId}
        className={styles.input}
        aria-invalid={message?.tone === "error" ? true : undefined}
        aria-describedby={descriptions.join(" ") || undefined}
        data-tone={message?.tone}
      />
      {/* Always in the page, so screen readers announce it when it fills. */}
      <p
        id={messageId}
        role="status"
        className={styles.message}
        data-tone={message?.tone}
      >
        {message && (
          <>
            <svg
              className={styles.icon}
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d={iconPaths[message.tone]}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{message.text}</span>
          </>
        )}
      </p>
    </div>
  );
}
