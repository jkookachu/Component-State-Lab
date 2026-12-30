export const themes = ["light", "dark"] as const;
export type Theme = (typeof themes)[number];

export const neutralTones = ["cool", "neutral", "warm"] as const;
export type NeutralTone = (typeof neutralTones)[number];

export const densities = ["compact", "default", "roomy"] as const;
export type Density = (typeof densities)[number];

export const fontIds = ["hanken", "public", "nunito", "plex"] as const;
export type FontId = (typeof fontIds)[number];

export const ranges = {
  radius: { min: 0, max: 24, step: 1 },
  borderWidth: { min: 1, max: 3, step: 1 },
  motion: { min: 0, max: 400, step: 10 },
} as const;

export type Tokens = {
  /** Lowercase #rrggbb. */
  accent: string;
  neutral: NeutralTone;
  /** Pixels. */
  radius: number;
  density: Density;
  /** Pixels. */
  borderWidth: number;
  font: FontId;
  /** Milliseconds. */
  motion: number;
};

export type PresetId = "studio" | "civic" | "soft" | "dense";

export const presets: Record<PresetId, { name: string; tokens: Tokens }> = {
  studio: {
    name: "Studio",
    tokens: {
      accent: "#0d6670",
      neutral: "neutral",
      radius: 6,
      density: "default",
      borderWidth: 1,
      font: "hanken",
      motion: 150,
    },
  },
  civic: {
    name: "Civic",
    tokens: {
      accent: "#1b4a9c",
      neutral: "cool",
      radius: 0,
      density: "default",
      borderWidth: 3,
      font: "public",
      motion: 0,
    },
  },
  soft: {
    name: "Soft",
    tokens: {
      accent: "#a33a5e",
      neutral: "warm",
      radius: 24,
      density: "roomy",
      borderWidth: 2,
      font: "nunito",
      motion: 280,
    },
  },
  dense: {
    name: "Dense",
    tokens: {
      accent: "#8f4a08",
      neutral: "neutral",
      radius: 2,
      density: "compact",
      borderWidth: 1,
      font: "plex",
      motion: 80,
    },
  },
};

export const presetIds = Object.keys(presets) as PresetId[];

export const defaultTokens = presets.studio.tokens;

export function sameTokens(a: Tokens, b: Tokens): boolean {
  return (Object.keys(a) as (keyof Tokens)[]).every((key) => a[key] === b[key]);
}
