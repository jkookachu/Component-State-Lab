"use client";

import { useEffect, useState } from "react";
import { TextField } from "@/components/specimens/text-field/text-field";
import { TryIt } from "./try-it";
import styles from "./try-it.module.css";

const CHECK_TIME_MS = 900;
const TAKEN = new Set(["studio", "admin", "mika"]);

type Result =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "error"; text: string }
  | { status: "free" };

/** What is wrong with the text itself, before asking whether it is taken. */
export function findUsernameProblem(value: string): string | null {
  if (value === "") return "Enter a username.";
  if (/\s/.test(value)) return "Remove the spaces. Use hyphens instead.";
  if (/[A-Z]/.test(value)) return "Use lowercase letters only.";
  if (/[^a-z0-9-]/.test(value))
    return "Use only lowercase letters, numbers, and hyphens.";
  if (value.length < 3) return "Use at least 3 characters.";
  return null;
}

export function TryTextField() {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<Result>({ status: "idle" });
  // Once someone has seen an error, they get feedback while they fix it.
  const [checksOnChange, setChecksOnChange] = useState(false);

  // Typing during a check changes `value`, which cancels the old answer.
  useEffect(() => {
    if (result.status !== "checking") return;
    const timer = setTimeout(() => {
      if (TAKEN.has(value)) {
        setChecksOnChange(true);
        setResult({
          status: "error",
          text: `${value} is taken. Try another name.`,
        });
      } else {
        setResult({ status: "free" });
      }
    }, CHECK_TIME_MS);
    return () => clearTimeout(timer);
  }, [result.status, value]);

  function check(next: string) {
    const problem = findUsernameProblem(next);
    if (problem) {
      setChecksOnChange(true);
      setResult({ status: "error", text: problem });
    } else {
      setResult({ status: "checking" });
    }
  }

  function change(next: string) {
    setValue(next);
    if (checksOnChange) check(next);
    else setResult({ status: "idle" });
  }

  function leave() {
    // Passing through an untouched field is not a mistake.
    if (value !== "" && result.status === "idle") check(value);
  }

  return (
    <TryIt caption="Type a name, then leave the field. Try studio, which is taken.">
      <div className={styles.field}>
        <TextField
          label="Username"
          helpText="Lowercase letters, numbers, and hyphens."
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={value}
          onChange={(event) => change(event.target.value)}
          onBlur={leave}
          loading={result.status === "checking"}
          loadingText="Checking if this name is free"
          errorText={result.status === "error" ? result.text : undefined}
          successText={
            result.status === "free" ? `${value} is free.` : undefined
          }
        />
      </div>
    </TryIt>
  );
}
