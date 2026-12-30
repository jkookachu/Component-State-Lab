import { hexToLinearRgb } from "@/lib/tokens/color";

/** WCAG 2.2 minimums: 1.4.3 for text, 1.4.11 for everything else. */
export const TEXT_MINIMUM = 4.5;
export const GRAPHIC_MINIMUM = 3;

function luminance(hex: string) {
  const [r, g, b] = hexToLinearRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two hex colors, 1 to 21. */
export function contrastRatio(first: string, second: string): number {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Rounds down, so 4.49 never reads as a passing 4.5. */
export function formatRatio(ratio: number): string {
  return `${(Math.floor(ratio * 10 + 1e-9) / 10).toFixed(1)}:1`;
}
