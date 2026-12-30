import { contrastRatio, TEXT_MINIMUM } from "@/lib/contrast/ratio";
import { hexToOklch, oklchToHex, type Oklch } from "./color";
import type { NeutralTone, Theme } from "./tokens";

export type Colors = {
  surface: string;
  text: string;
  textMuted: string;
  border: string;
  borderHover: string;
  accent: string;
  accentHover: string;
  accentPressed: string;
  accentSubtle: string;
  accentSubtlePressed: string;
  onAccent: string;
  focusRing: string;
  danger: string;
  success: string;
  disabledSurface: string;
  disabledText: string;
};

export type ColorName = keyof Colors;

/** How much lighter the accent gets in dark mode, up to the cap. */
const DARK_SHIFT = 0.25;
const DARK_CAP = 0.85;

const HOVER_STEP = 0.06;
const PRESSED_STEP = 0.12;

/** How strongly each tone tints the neutrals. */
const tones: Record<NeutralTone, { c: number; h: number }> = {
  cool: { c: 0.011, h: 250 },
  neutral: { c: 0, h: 0 },
  warm: { c: 0.013, h: 75 },
};

const lightness = {
  light: {
    surface: 0.99,
    text: 0.23,
    textMuted: 0.49,
    border: 0.6,
    borderHover: 0.36,
    subtle: 0.955,
    subtlePressed: 0.93,
    disabledSurface: 0.925,
    disabledText: 0.61,
  },
  dark: {
    surface: 0.2,
    text: 0.95,
    textMuted: 0.73,
    border: 0.56,
    borderHover: 0.82,
    subtle: 0.255,
    subtlePressed: 0.29,
    disabledSurface: 0.285,
    disabledText: 0.58,
  },
} as const;

/** Meaning stays put: error is red and success is green under any accent. */
const feedback: Record<Theme, { danger: string; success: string }> = {
  light: {
    danger: oklchToHex({ l: 0.51, c: 0.19, h: 27 }),
    success: oklchToHex({ l: 0.48, c: 0.12, h: 150 }),
  },
  dark: {
    danger: oklchToHex({ l: 0.76, c: 0.13, h: 24 }),
    success: oklchToHex({ l: 0.79, c: 0.14, h: 152 }),
  },
};

function pickLabel(fill: string) {
  return contrastRatio("#ffffff", fill) >= contrastRatio("#000000", fill)
    ? "#ffffff"
    : "#000000";
}

/** Past these, a step has no room left or washes the color out. */
const DARKEST_STEP = 0.12;
const LIGHTEST_STEP = 0.93;

/**
 * Hover and pressed move away from the page: darker in light mode, lighter in
 * dark mode. If that has no room, or would make the label hard to read, they
 * go the other way.
 */
function stepDirection(fill: Oklch, label: string, theme: Theme) {
  const awayFromPage = theme === "light" ? -1 : 1;
  const end = fill.l + awayFromPage * PRESSED_STEP;
  const hasRoom = end >= DARKEST_STEP && end <= LIGHTEST_STEP;
  const readable =
    contrastRatio(label, oklchToHex({ ...fill, l: end })) >= TEXT_MINIMUM;
  return hasRoom && readable ? awayFromPage : -awayFromPage;
}

/**
 * Every color a specimen uses, from one accent and one neutral tone.
 *
 * The dark accent is lighter by a fixed amount. It does not look at contrast,
 * so a poor choice still shows up in the contrast checks.
 */
export function deriveColors(
  accentHex: string,
  neutral: NeutralTone,
  theme: Theme,
): Colors {
  const input = hexToOklch(accentHex);
  const accent: Oklch =
    theme === "light"
      ? input
      : {
          ...input,
          l: Math.max(input.l, Math.min(input.l + DARK_SHIFT, DARK_CAP)),
        };
  const accentOut = theme === "light" ? accentHex : oklchToHex(accent);

  const onAccent = pickLabel(accentOut);
  const direction = stepDirection(accent, onAccent, theme);
  const step = (amount: number) =>
    oklchToHex({ ...accent, l: accent.l + direction * amount });

  const levels = lightness[theme];
  const tone = tones[neutral];
  const gray = (l: number) => oklchToHex({ l, ...tone });
  const tint = (l: number, share: number, most: number) =>
    oklchToHex({ l, c: Math.min(accent.c * share, most), h: accent.h });

  return {
    surface:
      theme === "light" && neutral === "neutral"
        ? "#ffffff"
        : gray(levels.surface),
    text: gray(levels.text),
    textMuted: gray(levels.textMuted),
    border: gray(levels.border),
    borderHover: gray(levels.borderHover),
    accent: accentOut,
    accentHover: step(HOVER_STEP),
    accentPressed: step(PRESSED_STEP),
    accentSubtle: tint(levels.subtle, 0.25, 0.03),
    accentSubtlePressed: tint(levels.subtlePressed, 0.35, 0.045),
    onAccent,
    focusRing: accentOut,
    ...feedback[theme],
    disabledSurface: gray(levels.disabledSurface),
    disabledText: gray(levels.disabledText),
  };
}
