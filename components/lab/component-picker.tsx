"use client";

import { useId, type ReactNode } from "react";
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
  return (
    <fieldset className={styles.picker}>
      <legend>
        <h2>Component</h2>
      </legend>
      <div className={styles.options}>
        {componentIds.map((id) => (
          <label key={id} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={id}
              checked={id === component}
              onChange={() => setComponent(id)}
            />
            <span>{componentStates[id].name}</span>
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
