"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  componentStates,
  stateNames,
  type ComponentId,
  type StateId,
} from "@/content/states";
import { ContrastBadge } from "./contrast-badge";
import controls from "./controls.module.css";
import { Handles } from "./handles";
import { useHeldState } from "./lab-provider";
import { useDetectState, useLiveState, useStageState } from "./live-state";
import styles from "./stage.module.css";
import { stageSurface, useStageTheme } from "./try-it";

type ShownState = { id: StateId; name?: string; note: string };

/** The states of a component with their names filled in. */
function shownStates(component: ComponentId) {
  const shown: readonly ShownState[] = componentStates[component].shown;
  return shown.map((state) => ({
    ...state,
    name: state.name ?? stateNames[state.id],
  }));
}

/** What is on the stage, in words. */
function Readout({ component }: { component: ComponentId }) {
  const { held } = useHeldState();
  const current = useStageState();
  const state = shownStates(component).find(({ id }) => id === current);
  return (
    <div className={styles.readout}>
      <p className={styles.mode}>{held ? "Holding still" : "Live now"}</p>
      <p className={styles.name}>{state?.name}</p>
      <p>{state?.note}</p>
      {/* Only for a state someone chose. Live ones already announce
          themselves, and naming every hover would never stop talking. */}
      <p role="status" className="visually-hidden">
        {held && state?.note}
      </p>
    </div>
  );
}

/** Live first, then every state. One tab stop, and arrow keys move. */
function Rail({ component }: { component: ComponentId }) {
  const { live, editing, setEditing } = useLiveState();
  const { held, setHeld } = useHeldState();
  const rowRef = useRef<HTMLDivElement>(null);
  const current = useStageState();

  // Brings the current state into the row, without moving the page.
  useEffect(() => {
    const row = rowRef.current;
    const option = row?.querySelector<HTMLElement>("[data-current]");
    if (!row || !option) return;
    const left = option.offsetLeft - row.offsetLeft;
    const right = left + option.offsetWidth;
    if (left < row.scrollLeft) row.scrollLeft = left;
    else if (right > row.scrollLeft + row.clientWidth)
      row.scrollLeft = right - row.clientWidth;
  }, [current]);

  const choose = (state: StateId | null) => {
    setEditing(false);
    setHeld(state);
  };
  const options = [
    { id: null, name: "Live" },
    ...shownStates(component).map(({ id, name }) => ({ id, name })),
  ];

  return (
    <div
      ref={rowRef}
      role="radiogroup"
      aria-label="State on the stage"
      className={styles.rail}
    >
      {options.map(({ id, name }) => (
        <label
          key={id ?? "live"}
          data-current={(id !== null && id === current) || undefined}
          data-now={(!held && !editing && id === live) || undefined}
        >
          <input
            type="radio"
            name={`${component}-state`}
            checked={!editing && held === id}
            onChange={() => choose(id)}
          />
          <span>{name}</span>
        </label>
      ))}
    </div>
  );
}

type StageProps = {
  component: ComponentId;
  /** The live component, with its caption and control. */
  demo: ReactNode;
  /** The same specimens as the tiles. Only the held one is on the page. */
  specimens: Partial<Record<StateId, ReactNode>>;
  /** One component on its own, for the handles. */
  editable: ReactNode;
};

export function Stage({ component, demo, specimens, editable }: StageProps) {
  const { editing, setEditing } = useLiveState();
  const { held, setHeld } = useHeldState();
  const theme = useStageTheme();
  const demoRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  useDetectState(demoRef, component);

  // Someone may choose a tile far below. Large screens keep the stage in view.
  // Small ones do not, so bring it back.
  const lastHeld = useRef(held);
  useEffect(() => {
    const stage = stageRef.current;
    if (held && held !== lastHeld.current && stage) {
      if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView();
    }
    lastHeld.current = held;
  }, [held]);

  const isLive = !held && !editing;

  return (
    <section
      ref={stageRef}
      className={styles.stage}
      data-editing={editing || undefined}
      aria-labelledby="try-heading"
    >
      <h2 id="try-heading" className="visually-hidden">
        Try it
      </h2>
      {/* Stays on the page while something else is shown, so nothing that was
          typed or uploaded gets lost. */}
      <div ref={demoRef} className={styles.demo} hidden={!isLive}>
        {demo}
      </div>

      {held && !editing && (
        <div
          {...stageSurface}
          className={`${styles.held} specimen-surface`}
          data-theme={theme}
        >
          <div className={styles.specimen} inert>
            {specimens[held]}
          </div>
          <ContrastBadge theme={theme} state={held} />
        </div>
      )}
      {editing && (
        <div
          className={styles.editing}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            setEditing(false);
            editRef.current?.focus();
          }}
        >
          <Handles key={component} theme={theme}>
            {editable}
          </Handles>
        </div>
      )}

      <div className={styles.actions}>
        {held && !editing && (
          <button
            type="button"
            className={controls.action}
            onClick={() => {
              setHeld(null);
              // This button goes away, so hand its focus on.
              editRef.current?.focus();
            }}
          >
            Go back to live
          </button>
        )}
        <button
          ref={editRef}
          type="button"
          className={controls.action}
          onClick={() => setEditing(!editing)}
        >
          {editing ? "Done" : "Edit"}
        </button>
      </div>

      <Rail component={component} />
      {!editing && <Readout component={component} />}
    </section>
  );
}
