import { oklchToHex } from "@/lib/tokens/color";
import {
  densities,
  fontIds,
  neutralTones,
  ranges,
  type Tokens,
} from "@/lib/tokens/tokens";
import { findFailures, nearestPassingAccent } from "./check";
import type { ContrastPair } from "./pairs";

/**
 * A random set of tokens that passes every contrast check. Pass a seeded
 * `random` to get repeatable results.
 */
export function surpriseTokens(
  pairs: readonly ContrastPair[],
  random: () => number = Math.random,
): Tokens {
  const pick = <Item>(items: readonly [Item, ...Item[]]): Item =>
    items[Math.floor(random() * items.length)] ?? items[0];
  const between = (low: number, high: number) => low + random() * (high - low);
  const onRange = ({ min, max, step }: (typeof ranges)[keyof typeof ranges]) =>
    min + step * Math.floor(random() * ((max - min) / step + 1));

  const neutral = pick(neutralTones);
  const drawn = oklchToHex({
    l: between(0.4, 0.56),
    c: between(0.06, 0.2),
    h: between(0, 360),
  });
  const passes = findFailures(pairs, { accent: drawn, neutral }).length === 0;
  const accent = passes
    ? drawn
    : nearestPassingAccent(pairs, { accent: drawn, neutral });
  if (!accent) return surpriseTokens(pairs, random);

  return {
    accent,
    neutral,
    radius: onRange(ranges.radius),
    density: pick(densities),
    borderWidth: onRange(ranges.borderWidth),
    font: pick(fontIds),
    motion: onRange(ranges.motion),
  };
}
