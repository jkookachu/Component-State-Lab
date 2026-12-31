import {
  componentIds,
  componentStates,
  stateNames,
  type ComponentId,
  type StateId,
} from "@/content/states";
import { parseHex } from "@/lib/tokens/color";
import {
  defaultTokens,
  densities,
  fontIds,
  neutralTones,
  ranges,
  themes,
  type Theme,
  type Tokens,
} from "@/lib/tokens/tokens";

export const themeViews = [...themes, "both"] as const;
export type ThemeView = Theme | "both";

/** Everything a shared link restores. */
export type LabState = {
  component: ComponentId;
  tokens: Tokens;
  /** What the visitor picked, or null while the screen size decides. */
  view: ThemeView | null;
  /** The state the stage holds still, or null for the live component. */
  held: StateId | null;
};

export const defaultLabState: LabState = {
  component: "combobox",
  tokens: defaultTokens,
  view: null,
  held: null,
};

const oneOf =
  <Value extends string>(values: readonly Value[]) =>
  (text: string): Value | null =>
    values.find((value) => value === text) ?? null;

const numberIn =
  ({ min, max, step }: { min: number; max: number; step: number }) =>
  (text: string): number | null => {
    // Digits only, so "1e2", "6.0", and " 6" do not get through.
    if (!/^\d{1,4}$/.test(text)) return null;
    const value = Number(text);
    const isAllowed =
      value >= min && value <= max && (value - min) % step === 0;
    return isAllowed ? value : null;
  };

/** One reader for each name in the query string. Null means not valid. */
const readers = {
  component: oneOf(componentIds),
  accent: parseHex,
  neutral: oneOf(neutralTones),
  radius: numberIn(ranges.radius),
  density: oneOf(densities),
  border: numberIn(ranges.borderWidth),
  font: oneOf(fontIds),
  motion: numberIn(ranges.motion),
  theme: oneOf(themeViews),
  state: oneOf(Object.keys(stateNames) as StateId[]),
};

type ParamName = keyof typeof readers;
export const paramNames = Object.keys(readers) as ParamName[];

/** Never throws. Anything missing or not valid falls back to its default. */
export function parseLabState(search: string): LabState {
  const params = new URLSearchParams(search);
  const read = <Name extends ParamName>(name: Name) =>
    readers[name](params.get(name) ?? "") as ReturnType<(typeof readers)[Name]>;

  const component = read("component") ?? defaultLabState.component;
  const held = read("state");
  const shown: readonly { id: StateId }[] = componentStates[component].shown;

  return {
    component,
    // A real state, but maybe not one of this component.
    held: shown.some(({ id }) => id === held) ? held : null,
    tokens: {
      accent: read("accent") ?? defaultTokens.accent,
      neutral: read("neutral") ?? defaultTokens.neutral,
      radius: read("radius") ?? defaultTokens.radius,
      density: read("density") ?? defaultTokens.density,
      borderWidth: read("border") ?? defaultTokens.borderWidth,
      font: read("font") ?? defaultTokens.font,
      motion: read("motion") ?? defaultTokens.motion,
    },
    view: read("theme"),
  };
}

function toParams({ component, tokens, view, held }: LabState) {
  return {
    component,
    // Without the #, which would turn into %23.
    accent: tokens.accent.slice(1),
    neutral: tokens.neutral,
    radius: String(tokens.radius),
    density: tokens.density,
    border: String(tokens.borderWidth),
    font: tokens.font,
    motion: String(tokens.motion),
    theme: view ?? "",
    state: held ?? "",
  } satisfies Record<ParamName, string>;
}

const defaultParams = toParams(defaultLabState);

/**
 * The query string for a state, with only what differs from the defaults.
 * Parameters that are not ours, such as campaign tags, stay as they are.
 */
export function writeLabState(state: LabState, currentSearch = ""): string {
  const params = new URLSearchParams(currentSearch);
  const next = toParams(state);
  for (const name of paramNames) {
    params.delete(name);
    if (next[name] !== defaultParams[name]) params.set(name, next[name]);
  }
  const search = params.toString();
  return search && `?${search}`;
}
