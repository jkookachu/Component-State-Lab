"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  describeFailure,
  nearestPassingAccent,
  type ContrastFailure,
} from "@/lib/contrast/check";
import { buttonPairs } from "@/lib/contrast/pairs";
import styles from "./contrast-summary.module.css";
import controls from "./controls.module.css";
import { useTokens } from "./lab-provider";

const themeNames = { light: "Light", dark: "Dark" } as const;

const failureKey = ({ theme, pair }: ContrastFailure) =>
  `${theme} ${pair.name}`;

function FailureItem({ failure }: { failure: ContrastFailure }) {
  return (
    <li>
      <strong>{themeNames[failure.theme]}:</strong> {describeFailure(failure)}
    </li>
  );
}

function BeforeAfter({ before, after }: { before: string; after: string }) {
  return (
    <dl className={styles.change}>
      {[
        { label: "Before", hex: before },
        { label: "After", hex: after },
      ].map(({ label, hex }) => (
        <div key={label}>
          <span
            className={styles.swatch}
            style={{ background: hex }}
            aria-hidden="true"
          />
          <dt>{label}</dt>
          <dd>{hex}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ContrastSummary() {
  const { tokens, setTokens, failures } = useTokens();
  const { accent, neutral } = tokens;
  const [fixed, setFixed] = useState<{ before: string; after: string } | null>(
    null,
  );
  const resultRef = useRef<HTMLParagraphElement>(null);
  const moveFocus = useRef(false);

  const suggestion = useMemo(
    () =>
      failures.length > 0
        ? nearestPassingAccent(buttonPairs, { accent, neutral })
        : null,
    [failures, accent, neutral],
  );
  // The result stays up until the accent moves again.
  const result =
    fixed?.after === accent && failures.length === 0 ? fixed : null;

  // "Fix it" removes itself, so hand its focus to the result.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    resultRef.current?.focus();
  }, [result]);

  function fix(after: string) {
    moveFocus.current = true;
    setFixed({ before: accent, after });
    setTokens({ ...tokens, accent: after });
  }

  const count = failures.length;
  const [worst, ...rest] = failures;

  return (
    <section aria-labelledby="contrast-heading">
      <h2 id="contrast-heading">Contrast checks</h2>
      <p
        ref={resultRef}
        tabIndex={-1}
        role="status"
        className={styles.headline}
        data-problem={count > 0 || undefined}
      >
        {count > 0
          ? `${count} ${count === 1 ? "pair needs" : "pairs need"} more contrast.`
          : result
            ? "Fixed. Every pair passes."
            : "Every pair passes."}
      </p>

      {worst ? (
        <>
          <ul className={styles.failures} role="list">
            <FailureItem failure={worst} />
          </ul>
          {rest.length > 0 && (
            <details className={styles.more}>
              <summary>Show {rest.length} more</summary>
              <ul className={styles.failures} role="list">
                {rest.map((failure) => (
                  <FailureItem key={failureKey(failure)} failure={failure} />
                ))}
              </ul>
            </details>
          )}
          {suggestion && (
            <div className={styles.fix}>
              <button
                type="button"
                className={controls.action}
                onClick={() => fix(suggestion)}
              >
                Fix it
              </button>
              <BeforeAfter before={accent} after={suggestion} />
            </div>
          )}
        </>
      ) : result ? (
        <BeforeAfter {...result} />
      ) : (
        <p className={styles.scope}>
          Text at 4.5:1. Edges, icons, and focus rings at 3:1. Light and dark.
        </p>
      )}
    </section>
  );
}
