"use client";

import type { ReactNode } from "react";
import type { StateId } from "@/content/states";
import { useHeldState } from "./lab-provider";
import { useLiveState, useStageState } from "./live-state";
import styles from "./state-tiles.module.css";

/** The specimens come in as children, so they do not re-render with it. */
export function Tile({
  state,
  name,
  children,
}: {
  state: StateId;
  name: string;
  children: ReactNode;
}) {
  const { held, setHeld } = useHeldState();
  const { editing, setEditing } = useLiveState();
  const isHeld = held === state && !editing;
  return (
    <li
      className={styles.tile}
      data-state={state}
      data-current={useStageState() === state || undefined}
    >
      <h3>
        {/* Its hit area covers the whole tile. */}
        <button
          type="button"
          aria-pressed={isHeld}
          onClick={() => {
            setEditing(false);
            setHeld(isHeld ? null : state);
          }}
        >
          {name}
        </button>
      </h3>
      {children}
    </li>
  );
}
