"use client";

import type { ReactNode } from "react";
import type { ThemeView } from "@/lib/url-state/url-state";
import { useThemeView } from "./lab-provider";
import { Segmented } from "./segmented";

const options: ReadonlyArray<{ value: ThemeView; label: string }> = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "both", label: "Both" },
];

export function ThemeViewControl() {
  const { view, setView } = useThemeView();
  return (
    <Segmented
      legend="Theme"
      inline
      options={options}
      value={view}
      onChange={setView}
    />
  );
}

/**
 * "auto" lets CSS pick by screen width until the visitor chooses, so the
 * first paint is right before any script runs.
 */
export function ThemeViewScope({ children }: { children: ReactNode }) {
  const { chosen } = useThemeView();
  return <div data-view={chosen ?? "auto"}>{children}</div>;
}
