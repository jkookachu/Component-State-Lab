"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/specimens/button/button";
import { useThemeView } from "./lab-provider";
import styles from "./try-it.module.css";

const SAVE_TIME_MS = 2000;

type Action = "changes" | "draft";

function savedMessage(action: Action, extraClicks: number) {
  const result = action === "changes" ? "Changes saved." : "Draft saved.";
  if (extraClicks === 0) return result;
  return `${result} ${extraClicks} extra ${extraClicks === 1 ? "click" : "clicks"} ignored.`;
}

export function TryButton() {
  const { view } = useThemeView();
  const [pending, setPending] = useState<Action | null>(null);
  const [message, setMessage] = useState("");
  const extraClicks = useRef(0);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      setMessage(savedMessage(pending, extraClicks.current));
      setPending(null);
    }, SAVE_TIME_MS);
    return () => clearTimeout(timer);
  }, [pending]);

  function save(action: Action) {
    extraClicks.current = 0;
    setMessage("");
    setPending(action);
  }

  function cancel() {
    setMessage(pending ? "Save canceled." : "Nothing to cancel.");
    setPending(null);
  }

  return (
    <section aria-labelledby="try-heading">
      <h2 id="try-heading">Try it</h2>
      <div
        className={`${styles.stage} specimen-surface`}
        data-theme={view === "dark" ? "dark" : "light"}
      >
        <div
          className={styles.controls}
          // Button swallows clicks while loading, so count them on the way in.
          onClickCapture={(event) => {
            const target = event.target;
            if (target instanceof Element && target.closest("[data-loading]")) {
              extraClicks.current += 1;
            }
          }}
        >
          <Button
            loading={pending === "changes"}
            loadingText="Saving changes"
            disabled={pending === "draft"}
            onClick={() => save("changes")}
          >
            Save changes
          </Button>
          <Button
            variant="secondary"
            loading={pending === "draft"}
            loadingText="Saving draft"
            disabled={pending === "changes"}
            onClick={() => save("draft")}
          >
            Save draft
          </Button>
          <Button variant="quiet" onClick={cancel}>
            Cancel
          </Button>
        </div>
      </div>
      <p className={styles.caption}>
        <span className={styles.hint} hidden={message !== ""}>
          {pending
            ? "Keep clicking. It only saves once."
            : "Save something, then click again while it loads."}
        </span>
        <span role="status">{message}</span>
      </p>
    </section>
  );
}
