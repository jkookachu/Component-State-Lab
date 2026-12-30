"use client";

import type { ReactNode } from "react";
import { useThemeView } from "./lab-provider";
import styles from "./try-it.module.css";

/** The live component on its surface, with a line of help or results below. */
export function TryIt({
  children,
  caption,
}: {
  children: ReactNode;
  caption: ReactNode;
}) {
  const { view } = useThemeView();
  return (
    <section aria-labelledby="try-heading">
      <h2 id="try-heading">Try it</h2>
      <div
        className={`${styles.stage} specimen-surface`}
        data-theme={view === "dark" ? "dark" : "light"}
      >
        {children}
      </div>
      <p className={styles.caption}>{caption}</p>
    </section>
  );
}
