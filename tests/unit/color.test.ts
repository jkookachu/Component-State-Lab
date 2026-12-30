import { describe, expect, test } from "vitest";
import { hexToOklch, oklchToHex, parseHex } from "@/lib/tokens/color";

describe("parseHex", () => {
  test.each([
    ["#0D6670", "#0d6670"],
    ["0d6670", "#0d6670"],
    ["#abc", "#aabbcc"],
    ["  #fff ", "#ffffff"],
  ])("reads %j", (text, hex) => expect(parseHex(text)).toBe(hex));

  test.each([
    "",
    "#",
    "#12",
    "#1234",
    "#12345g",
    "red",
    "#0d66701",
    "#ff ff ff",
  ])("rejects %j", (text) => expect(parseHex(text)).toBeNull());
});

describe("OKLCH", () => {
  // Reference values from the CSS Color 4 specification's own conversions.
  test.each([
    ["#ff0000", 0.628, 0.2577, 29.23],
    ["#00ff00", 0.8664, 0.2948, 142.5],
    ["#0000ff", 0.452, 0.3132, 264.05],
  ])("converts %s", (hex, l, c, h) => {
    const color = hexToOklch(hex);
    expect(color.l).toBeCloseTo(l, 3);
    expect(color.c).toBeCloseTo(c, 3);
    expect(color.h).toBeCloseTo(h, 1);
  });

  test("round trips every sampled sRGB color", () => {
    for (let value = 0; value <= 0xffffff; value += 9973) {
      const hex = `#${value.toString(16).padStart(6, "0")}`;
      expect(oklchToHex(hexToOklch(hex))).toBe(hex);
    }
  });

  test("keeps hue and lightness when sRGB cannot show the color", () => {
    const wanted = { l: 0.7, c: 0.4, h: 145 };
    const shown = hexToOklch(oklchToHex(wanted));
    expect(shown.c).toBeLessThan(wanted.c);
    expect(shown.l).toBeCloseTo(wanted.l, 2);
    expect(Math.abs(shown.h - wanted.h)).toBeLessThan(2);
  });
});
