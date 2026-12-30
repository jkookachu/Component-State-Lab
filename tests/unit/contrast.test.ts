import { describe, expect, test } from "vitest";
import {
  describeFailure,
  findFailures,
  nearestPassingAccent,
  worstFailureIn,
} from "@/lib/contrast/check";
import { allPairs, buttonPairs, textFieldPairs } from "@/lib/contrast/pairs";
import { contrastRatio, formatRatio } from "@/lib/contrast/ratio";
import { surpriseTokens } from "@/lib/contrast/surprise";
import { hexToOklch, oklchToHex } from "@/lib/tokens/color";
import { neutralTones, presetIds, presets, ranges } from "@/lib/tokens/tokens";

const passes = (choice: Parameters<typeof findFailures>[1]) =>
  findFailures(allPairs, choice).length === 0;

describe("contrastRatio", () => {
  test.each([
    ["#000000", "#ffffff", 21],
    ["#ffffff", "#ffffff", 1],
    ["#777777", "#ffffff", 4.478],
    ["#ff0000", "#ffffff", 3.998],
  ])("%s on %s", (a, b, ratio) => {
    expect(contrastRatio(a, b)).toBeCloseTo(ratio, 2);
    expect(contrastRatio(b, a)).toBe(contrastRatio(a, b));
  });

  test("rounds down, so a near miss never looks like a pass", () => {
    expect(formatRatio(4.499)).toBe("4.4:1");
    expect(formatRatio(4.5)).toBe("4.5:1");
    expect(formatRatio(21)).toBe("21.0:1");
  });
});

describe("findFailures", () => {
  test.each(presetIds)("the %s preset passes", (id) => {
    expect(findFailures(allPairs, presets[id].tokens)).toEqual([]);
  });

  test("a light accent fails in light, worst first, in plain words", () => {
    const failures = findFailures(buttonPairs, {
      accent: "#ffd400",
      neutral: "neutral",
    });
    expect(failures.every(({ theme }) => theme === "light")).toBe(true);
    expect(failures.map(describeFailure)).toContain(
      "Secondary label on the page is 1.4:1. It needs 4.5:1.",
    );
    const share = failures.map(({ ratio, pair }) => ratio / pair.minimum);
    expect(share).toEqual([...share].sort((a, b) => a - b));
  });

  test("a very dark accent fails in dark only", () => {
    const failures = findFailures(buttonPairs, {
      accent: "#0a0a0a",
      neutral: "neutral",
    });
    expect(new Set(failures.map(({ theme }) => theme))).toEqual(
      new Set(["dark"]),
    );
  });

  test("only the focus ring of Text Field depends on the accent", () => {
    for (const accent of ["#ffff00", "#000000", "#ff0000", "#ffffff"]) {
      for (const neutral of neutralTones) {
        for (const { pair } of findFailures(textFieldPairs, {
          accent,
          neutral,
        })) {
          expect(pair.name).toBe("Focus ring on the page");
        }
      }
    }
  });

  test("never judges the disabled state", () => {
    const failures = findFailures(buttonPairs, {
      accent: "#ffff00",
      neutral: "warm",
    });
    expect(worstFailureIn(failures, "light", "default")).toBeDefined();
    expect(worstFailureIn(failures, "light", "disabled")).toBeUndefined();
  });
});

describe("nearestPassingAccent", () => {
  test("finds a passing color for any accent and tone, close in hue", () => {
    for (const neutral of neutralTones) {
      for (const l of [0, 0.3, 0.7, 1]) {
        for (let h = 0; h < 360; h += 45) {
          const accent = oklchToHex({ l, c: 0.12, h });
          const fixed = nearestPassingAccent(allPairs, { accent, neutral });
          expect(fixed, `${accent} ${neutral}`).not.toBeNull();
          expect(passes({ accent: fixed ?? "", neutral })).toBe(true);
          if (l === 0.3 || l === 0.7) {
            const turn = Math.abs(
              hexToOklch(fixed ?? "").h - hexToOklch(accent).h,
            );
            expect(Math.min(turn, 360 - turn)).toBeLessThan(4);
          }
        }
      }
    }
  });

  test("leaves a passing accent alone", () => {
    expect(
      nearestPassingAccent(buttonPairs, { accent: "#0d6670", neutral: "cool" }),
    ).toBe("#0d6670");
  });

  test("moves no further than it has to", () => {
    const accent = "#2f8f9b";
    const fixed = nearestPassingAccent(buttonPairs, {
      accent,
      neutral: "neutral",
    });
    const { l: before } = hexToOklch(accent);
    const { l: after, c, h } = hexToOklch(fixed ?? "");
    expect(after).toBeLessThan(before);
    const oneStepBack = oklchToHex({ l: after + 0.006, c, h });
    expect(passes({ accent: oneStepBack, neutral: "neutral" })).toBe(false);
  });
});

test("surprise me only makes passing, in-range tokens, and varies them", () => {
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const accents = new Set<string>();
  for (let i = 0; i < 200; i += 1) {
    const tokens = surpriseTokens(allPairs, random);
    accents.add(tokens.accent);
    expect(passes(tokens)).toBe(true);
    for (const key of ["radius", "borderWidth", "motion"] as const) {
      const { min, max, step } = ranges[key];
      expect(tokens[key]).toBeGreaterThanOrEqual(min);
      expect(tokens[key]).toBeLessThanOrEqual(max);
      expect((tokens[key] - min) % step).toBe(0);
    }
  }
  expect(accents.size).toBeGreaterThan(190);
});
