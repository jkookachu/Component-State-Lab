export const stateNames = {
  default: "Default",
  hover: "Hover",
  "focus-visible": "Focus visible",
  pressed: "Pressed",
  filled: "Filled or selected",
  open: "Open",
  "drag-over": "Drag over",
  loading: "Loading",
  empty: "Empty",
  error: "Error",
  success: "Success",
  disabled: "Disabled",
  "long-content": "Long content",
} as const;

export type StateId = keyof typeof stateNames;

export type ComponentStates<Shown extends StateId = StateId> = {
  name: string;
  /** States in the grid, in order, each with why it looks the way it does. */
  shown: ReadonlyArray<{ id: Shown; note: string }>;
  /** States that do not apply, each with the reason. */
  leftOut: ReadonlyArray<{ id: Exclude<StateId, Shown>; reason: string }>;
};

export type ButtonStateId =
  | "default"
  | "hover"
  | "focus-visible"
  | "pressed"
  | "loading"
  | "disabled"
  | "long-content";

export const buttonStates: ComponentStates<ButtonStateId> = {
  name: "Button",
  shown: [
    {
      id: "default",
      note: "Reads as pressable at rest, with no help from hover.",
    },
    {
      id: "hover",
      note: "A small shift in fill. Touch screens may never show it, so it carries no meaning of its own.",
    },
    {
      id: "focus-visible",
      note: "A ring with a gap, so it stands apart from the button and the page.",
    },
    {
      id: "pressed",
      note: "One step past hover, so a press feels acknowledged before anything loads.",
    },
    {
      id: "loading",
      note: "Keeps its width, so nothing around it moves. Extra clicks are ignored.",
    },
    {
      id: "disabled",
      note: "Muted but still readable. The reason it is off belongs nearby.",
    },
    {
      id: "long-content",
      note: "Wraps instead of truncating. A clipped label hides what the button does.",
    },
  ],
  leftOut: [
    {
      id: "filled",
      reason:
        "Button starts an action and holds no value. A toggle would be its own component.",
    },
    {
      id: "open",
      reason:
        "A button can open a menu, but the menu owns the open state.",
    },
    {
      id: "drag-over",
      reason: "Button does not accept dropped files. File Upload does.",
    },
    {
      id: "empty",
      reason: "Button always has a label, so it is never empty.",
    },
    {
      id: "error",
      reason:
        "Button has no error state. The error belongs to the form or action that failed.",
    },
    {
      id: "success",
      reason:
        "Success belongs where the result appears. A button that briefly turns green is easy to miss.",
    },
  ],
};
