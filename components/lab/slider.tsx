"use client";

import { useId, type ReactNode } from "react";
import styles from "./controls.module.css";

type SliderProps = {
  label: string;
  unit: string;
  value: number;
  range: { min: number; max: number; step: number };
  onChange: (value: number) => void;
  note?: ReactNode;
};

export function Slider({
  label,
  unit,
  value,
  range,
  onChange,
  note,
}: SliderProps) {
  const id = useId();
  return (
    <div>
      <div className={styles.sliderRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        <input
          id={id}
          type="range"
          className={styles.range}
          {...range}
          value={value}
          aria-valuetext={`${value}${unit}`}
          aria-describedby={note ? `${id}-note` : undefined}
          onChange={(event) => onChange(event.target.valueAsNumber)}
        />
        <span aria-hidden="true">
          {value}
          {unit}
        </span>
      </div>
      {note && (
        <p id={`${id}-note`} className={styles.note}>
          {note}
        </p>
      )}
    </div>
  );
}
