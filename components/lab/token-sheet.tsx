"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useTokens } from "./lab-provider";
import styles from "./token-sheet.module.css";
import { useMediaQuery } from "./use-media-query";

/**
 * A plain column on wide screens. On narrow ones, a bar at the bottom that
 * opens into a sheet. The page behind stays usable, because watching the
 * component change is the point. One copy of the controls serves both, and
 * CSS picks the layout, so the first paint is right before any script runs.
 */
export function TokenSheet({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { failures } = useTokens();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const wasOpen = useRef(false);

  // On short screens the sheet can cover the live component. Bring it back
  // into view, but leave visitors alone who have scrolled on to the states.
  useEffect(() => {
    const justOpened = open && !wasOpen.current;
    wasOpen.current = open;
    if (!justOpened) return;
    // The live one, or whatever the stage holds in its place.
    const live = [...document.querySelectorAll("[data-stage-surface]")].find(
      (surface) => surface.checkVisibility(),
    );
    const top = live?.getBoundingClientRect().top ?? -1;
    if (top < 0 || top > window.innerHeight) return;
    // The scroll padding in the CSS keeps it clear of the sheet.
    live?.scrollIntoView({
      block: "nearest",
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [open, reducedMotion]);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    // Focus would be lost with the control it was on.
    buttonRef.current?.focus();
  }

  return (
    <div
      className={styles.sheet}
      data-open={open || undefined}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.bar}>
        <button
          ref={buttonRef}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          Tokens
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m3.5 10 4.5-4.5 4.5 4.5"
              stroke="currentColor"
              strokeWidth="1.75"
            />
          </svg>
        </button>
        {/* The full result is inside the sheet, and announced from there. */}
        <p
          className={styles.result}
          data-problem={failures.length > 0 || undefined}
        >
          {failures.length > 0
            ? `${failures.length} contrast ${failures.length === 1 ? "problem" : "problems"}`
            : "Contrast passes"}
        </p>
      </div>
      <div id={id} className={styles.body}>
        {children}
      </div>
    </div>
  );
}
