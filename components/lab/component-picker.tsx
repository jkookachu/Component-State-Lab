"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import {
  componentIds,
  componentStates,
  type ComponentId,
} from "@/content/states";
import styles from "./component-picker.module.css";
import { useComponent } from "./lab-provider";

export function ComponentPicker() {
  const { component, setComponent } = useComponent();
  const name = useId();
  const rowRef = useRef<HTMLDivElement>(null);

  // On a small phone a shared link can start with its component off the edge.
  useEffect(() => {
    const row = rowRef.current;
    const label = row?.querySelector("input:checked")?.parentElement;
    if (!row || !label) return;
    const right = label.offsetLeft + label.offsetWidth - row.offsetLeft;
    if (right > row.scrollLeft + row.clientWidth) row.scrollLeft = right;
  }, [component]);
  return (
    <fieldset className={styles.picker}>
      <legend>
        <h2 className="hidden-when-narrow">Component</h2>
      </legend>
      <div ref={rowRef} className={styles.options}>
        {componentIds.map((id) => (
          <label key={id} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={id}
              checked={id === component}
              onChange={() => setComponent(id)}
            />
            <span data-bold-width={componentStates[id].name}>
              {componentStates[id].name}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Mounts only the chosen component. The views themselves come from the page. */
export function ComponentView({
  views,
}: {
  views: Record<ComponentId, ReactNode>;
}) {
  const { component } = useComponent();
  return <div key={component}>{views[component]}</div>;
}
