"use client";

import { useId } from "react";
import styles from "./controls.module.css";

type SegmentedProps<Value extends string> = {
  legend: string;
  options: ReadonlyArray<{ value: Value; label: string }>;
  value: Value;
  onChange: (value: Value) => void;
  inline?: boolean;
};

export function Segmented<Value extends string>({
  legend,
  options,
  value,
  onChange,
  inline = false,
}: SegmentedProps<Value>) {
  const name = useId();
  return (
    <fieldset className={styles.fieldset} data-inline={inline || undefined}>
      <legend className={styles.label}>{legend}</legend>
      <div className={styles.segments}>
        {options.map((option) => (
          <label key={option.value} className={styles.segment}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span data-bold-width={option.label}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
