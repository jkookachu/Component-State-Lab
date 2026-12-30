"use client";

import { useId, useState } from "react";
import { parseHex } from "@/lib/tokens/color";
import styles from "./controls.module.css";

type AccentControlProps = {
  value: string;
  onChange: (hex: string) => void;
};

export function AccentControl({ value, onChange }: AccentControlProps) {
  const id = useId();
  // What is being typed. Null when the field simply mirrors the token.
  const [draft, setDraft] = useState<string | null>(null);
  const [showError, setShowError] = useState(false);

  function type(text: string) {
    setDraft(text);
    const hex = parseHex(text);
    if (hex) {
      setShowError(false);
      onChange(hex);
    }
  }

  function leave() {
    if (draft === null) return;
    if (parseHex(draft)) setDraft(null);
    else setShowError(true);
  }

  function pick(hex: string) {
    setDraft(null);
    setShowError(false);
    onChange(hex);
  }

  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className={styles.label}>
        Accent color
      </span>
      <div className={styles.accentRow}>
        <input
          type="color"
          className={styles.swatchInput}
          aria-label="Pick a color"
          value={value}
          onChange={(event) => pick(event.target.value)}
        />
        <input
          type="text"
          className={styles.textInput}
          aria-label="Hex value"
          aria-invalid={showError || undefined}
          aria-describedby={showError ? `${id}-error` : undefined}
          autoComplete="off"
          spellCheck={false}
          maxLength={7}
          value={draft ?? value}
          onChange={(event) => type(event.target.value)}
          onBlur={leave}
        />
      </div>
      {showError && (
        <p id={`${id}-error`} className={styles.error} role="alert">
          Enter a hex color, like #0d6670.
        </p>
      )}
    </div>
  );
}
