/** sRGB hex and OKLCH conversion. Matrices from bottosson.github.io/posts/oklab. */

export type Oklch = {
  /** Lightness, 0 to 1. Equal steps look equal across hues. */
  l: number;
  /** Chroma, 0 (gray) to about 0.32 inside sRGB. */
  c: number;
  /** Hue angle in degrees. */
  h: number;
};

type Rgb = readonly [number, number, number];

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Returns lowercase #rrggbb, or null when the text is not a hex color. */
export function parseHex(text: string): string | null {
  const digits = HEX.exec(text.trim())?.[1]?.toLowerCase();
  if (!digits) return null;
  return digits.length === 3
    ? `#${[...digits].map((digit) => digit + digit).join("")}`
    : `#${digits}`;
}

function toLinear(channel: number) {
  return channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4;
}

function toGamma(channel: number) {
  return channel <= 0.0031308
    ? channel * 12.92
    : 1.055 * channel ** (1 / 2.4) - 0.055;
}

export function hexToLinearRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [
    toLinear(((value >> 16) & 255) / 255),
    toLinear(((value >> 8) & 255) / 255),
    toLinear((value & 255) / 255),
  ];
}

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = hexToLinearRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const hue = (Math.atan2(bAxis, a) * 180) / Math.PI;
  return { l: lightness, c: Math.hypot(a, bAxis), h: (hue + 360) % 360 };
}

function oklchToLinearRgb({ l: lightness, c, h }: Oklch): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (rgb: Rgb) =>
  rgb.every((channel) => channel >= -0.0001 && channel <= 1.0001);

/**
 * Converts to hex. A color sRGB cannot show keeps its lightness and hue and
 * gives up chroma, so derived colors never shift hue.
 */
export function oklchToHex({ l, c, h }: Oklch): string {
  const lightness = Math.min(1, Math.max(0, l));
  let rgb = oklchToLinearRgb({ l: lightness, c, h });
  if (!inGamut(rgb)) {
    let low = 0;
    let high = c;
    for (let i = 0; i < 16; i += 1) {
      const middle = (low + high) / 2;
      if (inGamut(oklchToLinearRgb({ l: lightness, c: middle, h }))) {
        low = middle;
      } else {
        high = middle;
      }
    }
    rgb = oklchToLinearRgb({ l: lightness, c: low, h });
  }
  return `#${rgb
    .map((channel) =>
      Math.round(toGamma(Math.min(1, Math.max(0, channel))) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** How far apart two colors look. */
export function colorDistance(first: string, second: string): number {
  const a = hexToOklch(first);
  const b = hexToOklch(second);
  const toAxes = ({ c, h }: Oklch) =>
    [
      c * Math.cos((h * Math.PI) / 180),
      c * Math.sin((h * Math.PI) / 180),
    ] as const;
  const [a1, b1] = toAxes(a);
  const [a2, b2] = toAxes(b);
  return Math.hypot(a.l - b.l, a1 - a2, b1 - b2);
}
