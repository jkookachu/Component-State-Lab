import { describe, expect, test } from "vitest";
import { contrastRatio } from "@/lib/contrast/ratio";
import { hexToOklch, oklchToHex } from "@/lib/tokens/color";
import { deriveColors } from "@/lib/tokens/derive-colors";
import { neutralTones, themes } from "@/lib/tokens/tokens";

const sampleAccents = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].flatMap((l) =>
  [0, 0.08, 0.3].flatMap((c) =>
    [0, 60, 120, 180, 240, 300].map((h) => oklchToHex({ l, c, h })),
  ),
);

test("the light theme uses the accent exactly as given", () => {
  expect(deriveColors("#0d6670", "neutral", "light").accent).toBe("#0d6670");
});

test("the dark accent is lighter by a fixed amount, up to a cap", () => {
  const dark = (l: number) =>
    hexToOklch(
      deriveColors(oklchToHex({ l, c: 0.05, h: 200 }), "neutral", "dark")
        .accent,
    ).l;
  expect(dark(0.3)).toBeCloseTo(0.55, 2);
  expect(dark(0.45)).toBeCloseTo(0.7, 2);
  expect(dark(0.8)).toBeCloseTo(0.85, 2);
  expect(dark(0.95)).toBeCloseTo(0.95, 2);
});

describe.each(themes)("%s theme, any accent", (theme) => {
  test("labels on accent fills always reach 4.5:1", () => {
    for (const accent of sampleAccents) {
      const colors = deriveColors(accent, "neutral", theme);
      for (const fill of [
        colors.accent,
        colors.accentHover,
        colors.accentPressed,
      ]) {
        expect(contrastRatio(colors.onAccent, fill)).toBeGreaterThanOrEqual(
          4.5,
        );
      }
    }
  });

  test("default, hover, and pressed are three different colors", () => {
    for (const accent of sampleAccents) {
      const colors = deriveColors(accent, "neutral", theme);
      const fills = [colors.accent, colors.accentHover, colors.accentPressed];
      expect(new Set(fills).size, accent).toBe(3);
    }
  });

  test("body text is readable in every neutral tone", () => {
    for (const tone of neutralTones) {
      const { text, surface } = deriveColors("#0d6670", tone, theme);
      expect(contrastRatio(text, surface)).toBeGreaterThan(7);
    }
  });
});
