"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { fonts } from "@/lib/tokens/css";
import {
  densities,
  fontIds,
  ranges,
  type Theme,
  type Tokens,
} from "@/lib/tokens/tokens";
import styles from "./handles.module.css";
import { useTokens } from "./lab-provider";
import { stageSurface } from "./try-it";

/** How far to drag for one step of density or border width. */
const PIXELS_PER_STEP = 22;
/** From the bottom of the component to the labels under it. */
const LABEL_DROP = 56;
const LABEL_REACH = 28;

const densityNames = { compact: "Compact", default: "Default", roomy: "Roomy" };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(value)));

type Box = { x: number; y: number; width: number; height: number };

type HandleProps = {
  name: string;
  value: number;
  valueText: string;
  min: number;
  max: number;
  x: number;
  y: number;
  axis: "x" | "y";
  /** Turns a distance in pixels into a change in value. */
  fromDrag: (dx: number, dy: number) => number;
  onChange: (value: number) => void;
};

/** A slider in the shape of a dot. Drags with a pointer or moves with keys. */
function Handle({
  name,
  value,
  valueText,
  min,
  max,
  x,
  y,
  axis,
  fromDrag,
  onChange,
}: HandleProps) {
  const start = useRef<{ x: number; y: number; value: number } | null>(null);
  const change = (next: number) => {
    const allowed = clamp(next, min, max);
    if (allowed !== value) onChange(allowed);
  };

  function handleKeyDown(event: KeyboardEvent) {
    const targets: Partial<Record<string, number>> = {
      ArrowRight: value + 1,
      ArrowUp: value + 1,
      ArrowLeft: value - 1,
      ArrowDown: value - 1,
      Home: min,
      End: max,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    change(next);
  }

  function release() {
    start.current = null;
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`${name}, on the component`}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      className={styles.handle}
      data-axis={axis}
      style={{ left: x, top: y }}
      onKeyDown={handleKeyDown}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { x: event.clientX, y: event.clientY, value };
      }}
      onPointerMove={(event) => {
        const from = start.current;
        if (!from) return;
        const by = fromDrag(event.clientX - from.x, event.clientY - from.y);
        change(from.value + by);
      }}
      onPointerUp={release}
      onPointerCancel={release}
    />
  );
}

/**
 * The tokens, drawn on the component they shape. Each one changes the same
 * value as its control in the panel.
 */
export function Handles({
  theme,
  children,
}: {
  theme: Theme;
  /** One specimen. Its main control gets the handles. */
  children: ReactNode;
}) {
  const { tokens, setTokens } = useTokens();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const accentId = useId();
  const change = (part: Partial<Tokens>) => setTokens({ ...tokens, ...part });

  // The component moves and grows with its tokens, so follow it.
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    const control = surface?.querySelector(
      "button, input:not([type=file]), input[type=file] + div",
    );
    if (!surface || !control) return;
    const measure = () => {
      const outer = surface.getBoundingClientRect();
      const inner = control.getBoundingClientRect();
      setBox({
        x: inner.left - outer.left,
        y: inner.top - outer.top,
        width: inner.width,
        height: inner.height,
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(surface);
    observer.observe(control);
    return () => observer.disconnect();
  }, []);

  const density = densities.indexOf(tokens.density);
  const nextFont = fontIds[(fontIds.indexOf(tokens.font) + 1) % fontIds.length];

  const { x = 0, y = 0, width = 0, height = 0 } = box ?? {};
  const middle = x + width / 2;
  const bottom = y + height;
  const side = y + height / 2;
  const spread = clamp(width / 2, 170, 230);
  // Where the curve of the corner meets its diagonal.
  const corner = Math.min(tokens.radius * 1.5, height / 2) * 0.3;
  const at = (left: number, top: number) =>
    ({ "--left": `${left}px`, "--top": `${top}px` }) as CSSProperties;

  return (
    <div className={styles.wrapper}>
      <div
        {...stageSurface}
        ref={surfaceRef}
        className={`${styles.surface} specimen-surface`}
        data-theme={theme}
      >
        <div className={styles.component} inert>
          {children}
        </div>
        {box && (
          <>
            <svg className={styles.lines} aria-hidden="true">
              <path
                d={`M${x + corner} ${bottom - corner}L${middle - spread} ${bottom + LABEL_DROP}
                    M${middle} ${bottom}v${LABEL_DROP}
                    M${x + width - 24} ${bottom}L${middle + spread} ${bottom + LABEL_DROP}
                    M${x} ${side}h-${LABEL_REACH}
                    M${x + width} ${side}h${LABEL_REACH}`}
              />
            </svg>
            <Handle
              name="Corner radius"
              value={tokens.radius}
              valueText={`${tokens.radius}px`}
              {...ranges.radius}
              x={x + corner}
              y={bottom - corner}
              axis="x"
              fromDrag={(dx, dy) => (dx - dy) / 3}
              onChange={(radius) => change({ radius })}
            />
            <Handle
              name="Density"
              value={density}
              valueText={densityNames[tokens.density]}
              min={0}
              max={densities.length - 1}
              x={middle}
              y={bottom}
              axis="y"
              fromDrag={(_, dy) => dy / PIXELS_PER_STEP}
              onChange={(index) => change({ density: densities[index] })}
            />
            <Handle
              name="Border width"
              value={tokens.borderWidth}
              valueText={`${tokens.borderWidth}px`}
              {...ranges.borderWidth}
              x={x + width}
              y={side}
              axis="x"
              fromDrag={(dx) => dx / PIXELS_PER_STEP}
              onChange={(borderWidth) => change({ borderWidth })}
            />
          </>
        )}
      </div>
      <p className={styles.hint}>
        Drag a dot, or focus it and use the arrow keys.
      </p>
      {box && (
        <div className={styles.labels}>
          <p style={at(middle - spread, bottom + LABEL_DROP)}>
            Corner radius <b>{tokens.radius}px</b>
          </p>
          <p style={at(middle, bottom + LABEL_DROP)}>
            Density <b>{densityNames[tokens.density]}</b>
          </p>
          <button
            type="button"
            style={at(middle + spread, bottom + LABEL_DROP)}
            onClick={() => change({ font: nextFont })}
          >
            Font <b>{fonts[tokens.font].name}</b>
          </button>
          <div
            className={styles.accent}
            data-side="left"
            style={at(x - LABEL_REACH, side)}
          >
            <span
              className={styles.swatch}
              style={{ background: tokens.accent }}
              aria-hidden="true"
            />
            <label htmlFor={accentId}>Accent</label>
            <b>{tokens.accent}</b>
            <input
              id={accentId}
              type="color"
              value={tokens.accent}
              onChange={(event) => change({ accent: event.target.value })}
            />
          </div>
          <p data-side="right" style={at(x + width + LABEL_REACH, side)}>
            Border <b>{tokens.borderWidth}px</b>
          </p>
        </div>
      )}
    </div>
  );
}
