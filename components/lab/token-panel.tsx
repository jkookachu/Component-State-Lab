"use client";

import { useId } from "react";
import { allPairs } from "@/lib/contrast/pairs";
import { surpriseTokens } from "@/lib/contrast/surprise";
import { fonts } from "@/lib/tokens/css";
import {
  defaultTokens,
  fontIds,
  presetIds,
  presets,
  ranges,
  sameTokens,
  type Density,
  type NeutralTone,
  type Tokens,
} from "@/lib/tokens/tokens";
import { AccentControl } from "./accent-control";
import controls from "./controls.module.css";
import { useTokens } from "./lab-provider";
import { Segmented } from "./segmented";
import { Slider } from "./slider";
import styles from "./token-panel.module.css";
import { useMediaQuery } from "./use-media-query";

const toneOptions: ReadonlyArray<{ value: NeutralTone; label: string }> = [
  { value: "cool", label: "Cool" },
  { value: "neutral", label: "Neutral" },
  { value: "warm", label: "Warm" },
];

const densityOptions: ReadonlyArray<{ value: Density; label: string }> = [
  { value: "compact", label: "Compact" },
  { value: "default", label: "Default" },
  { value: "roomy", label: "Roomy" },
];

export function TokenPanel() {
  const { tokens, setTokens } = useTokens();
  const fontId = useId();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const change = (changed: Partial<Tokens>) =>
    setTokens({ ...tokens, ...changed });

  return (
    <section aria-labelledby="tokens-heading">
      <h2 id="tokens-heading" className="hidden-when-narrow">
        Tokens
      </h2>
      <p className={styles.hint}>Change a token. Every state updates.</p>

      <div className={styles.presets} role="group" aria-label="Presets">
        {presetIds.map((id) => {
          const preset = presets[id];
          return (
            <button
              key={id}
              type="button"
              className={controls.action}
              aria-pressed={sameTokens(tokens, preset.tokens)}
              onClick={() => setTokens(preset.tokens)}
            >
              <span
                className={styles.chip}
                aria-hidden="true"
                style={{
                  background: preset.tokens.accent,
                  borderRadius: Math.min(preset.tokens.radius, 8),
                }}
              />
              {preset.name}
            </button>
          );
        })}
        <button
          type="button"
          className={controls.action}
          onClick={() => setTokens(defaultTokens)}
        >
          Reset
        </button>
        <button
          type="button"
          className={controls.action}
          onClick={() => setTokens(surpriseTokens(allPairs))}
        >
          Surprise me
        </button>
      </div>

      <div className={styles.controls}>
        <AccentControl
          value={tokens.accent}
          onChange={(accent) => change({ accent })}
        />
        <Segmented
          legend="Neutral tone"
          options={toneOptions}
          value={tokens.neutral}
          onChange={(neutral) => change({ neutral })}
        />
        <Segmented
          legend="Density"
          options={densityOptions}
          value={tokens.density}
          onChange={(density) => change({ density })}
        />
        <div>
          <label htmlFor={fontId} className={controls.label}>
            Font
          </label>
          <select
            id={fontId}
            className={controls.select}
            value={tokens.font}
            onChange={(event) => {
              const font = fontIds.find((id) => id === event.target.value);
              if (font) change({ font });
            }}
          >
            {fontIds.map((id) => (
              <option key={id} value={id}>
                {fonts[id].name}
              </option>
            ))}
          </select>
        </div>
        <Slider
          label="Corner radius"
          unit="px"
          range={ranges.radius}
          value={tokens.radius}
          onChange={(radius) => change({ radius })}
        />
        <Slider
          label="Border width"
          unit="px"
          range={ranges.borderWidth}
          value={tokens.borderWidth}
          onChange={(borderWidth) => change({ borderWidth })}
        />
        <Slider
          label="Motion speed"
          unit="ms"
          range={ranges.motion}
          value={tokens.motion}
          onChange={(motion) => change({ motion })}
          note={
            reducedMotion &&
            "Your device asks for reduced motion, so transitions stay off here."
          }
        />
      </div>
    </section>
  );
}
