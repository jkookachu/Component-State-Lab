"use client";

import type { ReactNode } from "react";
import { useThemeView } from "./lab-provider";
import styles from "./try-it.module.css";

/** The token sheet scrolls to this, so it stays in view. */
export const LIVE_COMPONENT_ID = "live-component";

/** The live component on its surface, with a line of help or results below. */
export function TryIt({
  children,
  caption,
  control,
}: {
  children: ReactNode;
  /** The lab's own control for the demo. Sits outside the specimen surface. */
  control?: ReactNode;
  caption: ReactNode;
}) {
  const { view } = useThemeView();
  return (
    <section aria-labelledby="try-heading">
      <h2 id="try-heading">Try it</h2>
      <div
        id={LIVE_COMPONENT_ID}
        className={`${styles.stage} specimen-surface`}
        data-theme={view === "dark" ? "dark" : "light"}
      >
        {children}
      </div>
      <div className={styles.footer}>
        <p className={styles.caption}>{caption}</p>
        {control}
      </div>
    </section>
  );
}
