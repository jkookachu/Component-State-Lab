import { colorDistance, hexToOklch, oklchToHex } from "@/lib/tokens/color";
import { deriveColors } from "@/lib/tokens/derive-colors";
import { themes, type NeutralTone, type Theme } from "@/lib/tokens/tokens";
import type { StateId } from "@/content/states";
import type { ContrastPair } from "./pairs";
import { contrastRatio, formatRatio } from "./ratio";

export type ContrastFailure = {
  theme: Theme;
  pair: ContrastPair;
  ratio: number;
};

type ColorChoice = { accent: string; neutral: NeutralTone };

/** Worst first: furthest below what the pair needs. */
export function findFailures(
  pairs: readonly ContrastPair[],
  { accent, neutral }: ColorChoice,
): ContrastFailure[] {
  return themes
    .flatMap((theme) => {
      const colors = deriveColors(accent, neutral, theme);
      return pairs.map((pair) => ({
        theme,
        pair,
        ratio: contrastRatio(colors[pair.foreground], colors[pair.background]),
      }));
    })
    .filter(({ pair, ratio }) => ratio < pair.minimum)
    .sort((a, b) => a.ratio / a.pair.minimum - b.ratio / b.pair.minimum);
}

/** "Secondary label on the page is 3.1:1. It needs 4.5:1." */
export function describeFailure({ pair, ratio }: ContrastFailure): string {
  return `${pair.name} is ${formatRatio(ratio)}. It needs ${formatRatio(pair.minimum)}.`;
}

export function worstFailureIn(
  failures: readonly ContrastFailure[],
  theme: Theme,
  state: StateId,
): ContrastFailure | undefined {
  return failures.find(
    (failure) => failure.theme === theme && failure.pair.states.includes(state),
  );
}

const SEARCH_STEP = 0.0025;

/**
 * The closest accent that passes every pair in both themes. Keeps the hue and
 * as much chroma as sRGB allows, and moves lightness. Null if none passes.
 */
export function nearestPassingAccent(
  pairs: readonly ContrastPair[],
  { accent, neutral }: ColorChoice,
): string | null {
  const start = hexToOklch(accent);
  let best: { hex: string; distance: number } | null = null;

  for (const direction of [-1, 1]) {
    for (let l = start.l; l >= 0 && l <= 1; l += direction * SEARCH_STEP) {
      // Lightness alone already puts this further away than the best so far.
      if (best && Math.abs(l - start.l) >= best.distance) break;
      const hex = oklchToHex({ ...start, l });
      if (findFailures(pairs, { accent: hex, neutral }).length > 0) continue;
      const distance = colorDistance(accent, hex);
      if (!best || distance < best.distance) best = { hex, distance };
    }
  }
  return best?.hex ?? null;
}
