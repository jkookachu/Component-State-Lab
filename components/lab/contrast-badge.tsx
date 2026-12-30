"use client";

import type { StateId } from "@/content/states";
import { worstFailureIn } from "@/lib/contrast/check";
import { formatRatio } from "@/lib/contrast/ratio";
import type { Theme } from "@/lib/tokens/tokens";
import styles from "./contrast-badge.module.css";
import { useTokens } from "./lab-provider";

/** Reads the tokens itself, so the specimen beside it does not re-render. */
export function ContrastBadge({
  theme,
  state,
}: {
  theme: Theme;
  state: StateId;
}) {
  const { failures } = useTokens();

  if (state === "disabled") {
    return <p className={styles.badge}>Exempt</p>;
  }
  const failure = worstFailureIn(failures, theme, state);
  if (!failure) return null;
  return (
    <p className={styles.badge} data-problem="">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M8 2 14.5 13.5h-13zM8 6.5v3.25M8 11.25v1"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      Low contrast, {formatRatio(failure.ratio)}
    </p>
  );
}
