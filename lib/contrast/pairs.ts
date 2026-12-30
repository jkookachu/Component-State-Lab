import type {
  ButtonStateId,
  ComboboxStateId,
  ComponentId,
  FileUploadStateId,
  StateId,
  TextFieldStateId,
} from "@/content/states";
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

const everyTextFieldState: readonly TextFieldStateId[] = [
  "default",
  "hover",
  "focus-visible",
  "filled",
  "loading",
  "error",
  "success",
  "long-content",
];

export const textFieldPairs: readonly ContrastPair<TextFieldStateId>[] = [
  {
    name: "Label and value on the page",
    foreground: "text",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: everyTextFieldState,
  },
  {
    name: "Help text on the page",
    foreground: "textMuted",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: everyTextFieldState,
  },
  {
    name: "Field border on the page",
    foreground: "border",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["default", "focus-visible", "filled", "loading", "long-content"],
  },
  {
    name: "Field border on hover",
    foreground: "borderHover",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["hover"],
  },
  {
    name: "Focus ring on the page",
    foreground: "focusRing",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["focus-visible"],
  },
  {
    name: "Error message on the page",
    foreground: "danger",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: ["error"],
  },
  {
    name: "Success message on the page",
    foreground: "success",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: ["success"],
  },
];

const everyComboboxState: readonly ComboboxStateId[] = [
  "default",
  "hover",
  "focus-visible",
  "filled",
  "open",
  "loading",
  "empty",
  "error",
  "long-content",
];

export const comboboxPairs: readonly ContrastPair<ComboboxStateId>[] = [
  {
    name: "Label, value, and options on the page",
    foreground: "text",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: everyComboboxState,
  },
  {
    name: "Help text on the page",
    foreground: "textMuted",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: everyComboboxState,
  },
  {
    name: "Active option label on the accent",
    foreground: "onAccent",
    background: "accent",
    minimum: TEXT_MINIMUM,
    states: ["open", "long-content"],
  },
  {
    name: "Active option on the page",
    foreground: "accent",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["open", "long-content"],
  },
  {
    name: "Field and list borders on the page",
    foreground: "border",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: everyComboboxState.filter((state) => state !== "hover"),
  },
  {
    name: "Field border on hover",
    foreground: "borderHover",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["hover"],
  },
  {
    name: "Focus ring on the page",
    foreground: "focusRing",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["focus-visible", "open", "loading", "empty", "long-content"],
  },
  {
    name: "Error message on the page",
    foreground: "danger",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: ["error"],
  },
];

const everyFileUploadState: readonly FileUploadStateId[] = [
  "default",
  "hover",
  "focus-visible",
  "drag-over",
  "loading",
  "filled",
  "error",
  "success",
  "long-content",
];

export const fileUploadPairs: readonly ContrastPair<FileUploadStateId>[] = [
  {
    name: "Label and file name on the page",
    foreground: "text",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: everyFileUploadState,
  },
  {
    name: "Help text on the page",
    foreground: "textMuted",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: everyFileUploadState,
  },
  {
    name: '"Choose a file" on the page',
    foreground: "accent",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: ["default", "hover", "focus-visible", "error"],
  },
  {
    name: '"Choose a file" while dragging',
    foreground: "accent",
    background: "accentSubtle",
    minimum: TEXT_MINIMUM,
    states: ["drag-over"],
  },
  {
    name: "Other text while dragging",
    foreground: "text",
    background: "accentSubtle",
    minimum: TEXT_MINIMUM,
    states: ["drag-over"],
  },
  {
    name: "Drop area border while dragging",
    foreground: "accent",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["drag-over"],
  },
  {
    name: "Border on the page",
    foreground: "border",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: [
      "default",
      "focus-visible",
      "loading",
      "filled",
      "error",
      "long-content",
    ],
  },
  {
    name: "Border on hover",
    foreground: "borderHover",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["hover"],
  },
  {
    name: "Focus ring on the page",
    foreground: "focusRing",
    background: "surface",
    minimum: GRAPHIC_MINIMUM,
    states: ["focus-visible"],
  },
  {
    name: "Progress bar on its track",
    foreground: "accent",
    background: "disabledSurface",
    minimum: GRAPHIC_MINIMUM,
    states: ["loading"],
  },
  {
    name: "Error message on the page",
    foreground: "danger",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: ["error"],
  },
  {
    name: "Success message on the page",
    foreground: "success",
    background: "surface",
    minimum: TEXT_MINIMUM,
    states: ["success"],
  },
];

export const pairsByComponent: Record<ComponentId, readonly ContrastPair[]> = {
  button: buttonPairs,
  "text-field": textFieldPairs,
  combobox: comboboxPairs,
  "file-upload": fileUploadPairs,
};

/** Used to choose colors, so a fix or a surprise holds for every component. */
export const allPairs: readonly ContrastPair[] =
  Object.values(pairsByComponent).flat();
