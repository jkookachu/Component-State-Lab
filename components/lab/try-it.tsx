"use client";

import type { ReactNode } from "react";
import { useThemeView } from "./lab-provider";
import styles from "./try-it.module.css";

/**
 * Marks whatever is on the stage, live or held. The token sheet scrolls to it,
 * so it stays in view.
 */
export const stageSurface = { "data-stage-surface": "" };

export function useStageTheme() {
  const { view } = useThemeView();
  return view === "dark" ? "dark" : "light";
}

/** The live component on its surface. The stage places the three parts. */
export function TryIt({
  children,
  caption,
  control,
}: {
  children: ReactNode;
  /** What to try, or what just happened. */
  caption: ReactNode;
  /** The lab's own control for the demo. */
  control?: ReactNode;
}) {
  return (
    <>
      <div
        {...stageSurface}
        className={`${styles.surface} specimen-surface`}
        data-theme={useStageTheme()}
      >
        {children}
      </div>
      <p className={styles.caption}>{caption}</p>
      {control && <div className={styles.control}>{control}</div>}
    </>
  );
}
