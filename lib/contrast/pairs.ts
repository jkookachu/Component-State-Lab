import type { ButtonStateId, StateId } from "@/content/states";
import type { ColorName } from "@/lib/tokens/derive-colors";
import { GRAPHIC_MINIMUM, TEXT_MINIMUM } from "./ratio";

export type ContrastPair<State extends StateId = StateId> = {
  /** Reads as the start of a sentence: "[name] is 3.1:1." */
  name: string;
  foreground: ColorName;
  background: ColorName;
  minimum: number;
  /** The grid rows this pair appears in. */
  states: readonly State[];
};

/** Disabled is not here on purpose. WCAG exempts inactive controls. */
export const buttonPairs: readonly ContrastPair<ButtonStateId>[] = [
  {
    name: "Primary label on the accent",
    foreground: "onAccent",
    background: "accent",
    minimum: TEXT_MINIMUM,
    states: ["default", "focus-visible", "long-content"],
  },
  {
    name: "Primary label on hover",
    foreground: "onAccent",
    background: "accentHover",
    minimum: TEXT_MINIMUM,
    states: ["hover"],
  },
  {
    name: "Primary label when pressed",
    foreground: "onAccent",
    background: "accentPressed",
    minimum: TEXT_MINIMUM,
    states: ["pressed"],
  },
  {
    name: "Secondary label on the page",
    foreground: "accent",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: ["default", "focus-visible", "long-content"],
  },
  {
    name: "Secondary label on hover",
    foreground: "accent",
    background: "accentSubtle",
    minimum: TEXT_MINIMUM,
    states: ["hover"],
  },
  {
    name: "Secondary label when pressed",
    foreground: "accent",
    background: "accentSubtlePressed",
    minimum: TEXT_MINIMUM,
    states: ["pressed"],
  },
  {
    name: "Button edge on the page",
    foreground: "accent",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: [
      "default",
      "hover",
      "focus-visible",
      "pressed",
      "loading",
      "long-content",
    ],
  },
  {
    name: "Button edge on hover",
    foreground: "accentHover",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["hover"],
  },
  {
    name: "Button edge when pressed",
    foreground: "accentPressed",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["pressed"],
  },
  {
    name: "Loading spinner on the accent",
    foreground: "onAccent",
    background: "accent",
    minimum: GRAPHIC_MINIMUM,
    states: ["loading"],
  },
  {
    name: "Loading spinner on the page",
    foreground: "accent",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["loading"],
  },
  {
    name: "Focus ring on the page",
    foreground: "focusRing",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["focus-visible"],
  },
];
