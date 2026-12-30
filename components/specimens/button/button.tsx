"use client";

import type { ComponentPropsWithRef, MouseEvent } from "react";
import styles from "./button.module.css";

export type ButtonVariant = "primary" | "secondary" | "quiet";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
  /** Shows a spinner and ignores clicks. The button keeps its width and focus. */
  loading?: boolean;
  /** Read out by screen readers when loading starts. */
  loadingText?: string;
};

export function Button({
  variant = "primary",
  loading = false,
  loadingText = "Loading",
  type = "button",
  className,
  onClick,
  children,
  "aria-disabled": ariaDisabled,
  ...rest
}: ButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) {
      // Also stops a second form submit.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  return (
    <>
      <button
        {...rest}
        type={type}
        className={[styles.button, styles[variant], className]
          .filter(Boolean)
          .join(" ")}
        // aria-disabled instead of disabled, so the button does not lose focus.
        aria-disabled={loading ? true : ariaDisabled}
        data-loading={loading ? "" : undefined}
        onClick={handleClick}
      >
        <span className={styles.label}>{children}</span>
        {loading && (
          <svg
            className={styles.spinner}
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 1.5A6.5 6.5 0 1 0 14.5 8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
      {/* Sits outside the button, because screen readers do not reliably
          announce live regions inside one. */}
      <span role="status" className={styles.status}>
        {loading ? loadingText : ""}
      </span>
    </>
  );
}
