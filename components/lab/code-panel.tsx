"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Sources } from "@/lib/code/read-sources";
import { tokensToCss } from "@/lib/tokens/css";
import styles from "./code-panel.module.css";
import controls from "./controls.module.css";
import { useComponent, useTokens } from "./lab-provider";

const COPIED_TIME_MS = 4000;

const tabs = [
  { id: "component", label: "Component" },
  { id: "styles", label: "Styles" },
  { id: "tokens", label: "Tokens" },
] as const;

type TabId = (typeof tabs)[number]["id"];

type CodeViewProps = {
  panelId: string;
  tabId: string;
  file: string;
  code: string;
};

/** One file, with a button that copies it. */
function CodeView({ panelId, tabId, file, code }: CodeViewProps) {
  const [result, setResult] = useState<"copied" | "blocked" | null>(null);
  const panelRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    // The "blocked" hint stays, because the visitor still has to act on it.
    if (result !== "copied") return;
    const timer = setTimeout(() => setResult(null), COPIED_TIME_MS);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      // Missing on pages without HTTPS, which throws and lands below.
      await navigator.clipboard.writeText(code);
      setResult("copied");
    } catch {
      const panel = panelRef.current;
      if (!panel) return;
      panel.focus();
      window.getSelection()?.selectAllChildren(panel);
      setResult("blocked");
    }
  }

  return (
    <>
      <div className={styles.bar}>
        <span className={styles.file}>{file}</span>
        <span role="status" className={styles.message}>
          {result === "copied" && `Copied ${file}.`}
          {result === "blocked" && "Press Ctrl+C or Cmd+C to copy."}
        </span>
        <button type="button" className={controls.action} onClick={copy}>
          Copy
        </button>
      </div>
      <pre
        ref={panelRef}
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId}
        // Focusable, so the keyboard can scroll it.
        tabIndex={0}
        className={styles.code}
      >
        <code>{code}</code>
      </pre>
    </>
  );
}

/** Apart from the rest, so a token change re-renders only this tab. */
function TokensView(props: Omit<CodeViewProps, "code">) {
  const { tokens } = useTokens();
  return <CodeView {...props} code={tokensToCss(tokens, "copy")} />;
}

export function CodePanel({ sources }: { sources: Sources }) {
  const { component } = useComponent();
  const [active, setActive] = useState<TabId>("component");
  const id = useId();
  const tabId = (tab: TabId) => `${id}-${tab}-tab`;
  const panelId = `${id}-panel`;

  function handleKeyDown(event: KeyboardEvent) {
    const index = tabs.findIndex((tab) => tab.id === active);
    const targets: Partial<Record<string, number>> = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = tabs[targets[event.key] ?? -1];
    if (!next) return;
    event.preventDefault();
    setActive(next.id);
    document.getElementById(tabId(next.id))?.focus();
  }

  const shared = { panelId, tabId: tabId(active) };
  const { tsx, css } = sources[component];

  return (
    <section className={styles.section} aria-labelledby="code-heading">
      <h2 id="code-heading">Code</h2>
      <p className={styles.hint}>
        Save all three files, then import tokens.css once.
      </p>
      <div
        role="tablist"
        aria-labelledby="code-heading"
        className={styles.tabs}
        onKeyDown={handleKeyDown}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={tabId(tab.id)}
            aria-selected={tab.id === active}
            aria-controls={tab.id === active ? panelId : undefined}
            tabIndex={tab.id === active ? 0 : -1}
            className={styles.tab}
            data-bold-width={tab.label}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {/* Keys start each file at its top, with no message left over. */}
      {active === "component" && (
        <CodeView
          key={`${component}-tsx`}
          {...shared}
          file={`${component}.tsx`}
          code={tsx}
        />
      )}
      {active === "styles" && (
        <CodeView
          key={`${component}-css`}
          {...shared}
          file={`${component}.module.css`}
          code={css}
        />
      )}
      {active === "tokens" && <TokensView {...shared} file="tokens.css" />}
    </section>
  );
}
