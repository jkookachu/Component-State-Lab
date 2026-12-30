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
  shown: ReadonlyArray<{
    id: Shown;
    note: string;
    /** Only where the shared name does not fit this component. */
    name?: string;
  }>;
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
      reason: "A button can open a menu, but the menu owns the open state.",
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

export type TextFieldStateId =
  | "default"
  | "hover"
  | "focus-visible"
  | "filled"
  | "loading"
  | "error"
  | "success"
  | "disabled"
  | "long-content";

export const textFieldStates: ComponentStates<TextFieldStateId> = {
  name: "Text Field",
  shown: [
    {
      id: "default",
      note: "The label is always visible. Help sits above the field, where autofill menus cannot cover it.",
    },
    {
      id: "hover",
      note: "A stronger border. Enough to invite a click, quieter than focus.",
    },
    {
      id: "focus-visible",
      note: "The same ring as every other control. Mouse users see it too, because typing comes next.",
    },
    {
      id: "filled",
      name: "Filled",
      note: "The value stands out more than the help text, so an answer never looks like a hint.",
    },
    {
      id: "loading",
      note: "Says what is being checked. The field stays editable, so nobody has to wait.",
    },
    {
      id: "error",
      note: "An icon and a sentence that says how to fix it. Color is never the only signal.",
    },
    {
      id: "success",
      note: "Only used when the answer was in doubt, like whether a name is free.",
    },
    {
      id: "disabled",
      note: "The value fades, but the label and the reason it is off stay readable.",
    },
    {
      id: "long-content",
      note: "The label and help wrap. A long value ends in an ellipsis until the field takes focus.",
    },
  ],
  leftOut: [
    {
      id: "pressed",
      reason:
        "Pressing a field focuses it, so focus is the state that matters.",
    },
    {
      id: "open",
      reason: "Nothing opens. A field with a list of options is a Combobox.",
    },
    {
      id: "drag-over",
      reason: "Text Field takes text. File Upload takes files.",
    },
    {
      id: "empty",
      reason: "An empty field is the default state.",
    },
  ],
};

export type ComboboxStateId =
  | "default"
  | "hover"
  | "focus-visible"
  | "filled"
  | "open"
  | "loading"
  | "empty"
  | "error"
  | "disabled"
  | "long-content";

export const comboboxStates: ComponentStates<ComboboxStateId> = {
  name: "Combobox",
  shown: [
    {
      id: "default",
      note: "Looks like a text field, because you can type in it. The arrow says there is also a list.",
    },
    {
      id: "hover",
      note: "The same border change as Text Field. The two sit side by side in forms.",
    },
    {
      id: "focus-visible",
      note: "Focus alone does not open the list, so tabbing through a form stays calm.",
    },
    {
      id: "filled",
      name: "Selected",
      note: "Reads as an answer. Unfinished typing goes back to this when you leave.",
    },
    {
      id: "open",
      note: "The solid row is where the arrow keys are. The check is the current choice. They can differ, so they look different.",
    },
    {
      id: "loading",
      note: "Says what is loading. After the first search, earlier results stay up so the list does not blink.",
    },
    {
      id: "empty",
      note: "Repeats what was typed, so a typo is easy to spot.",
    },
    {
      id: "error",
      note: "The load failed, not the visitor. The border stays calm, the text stays put, and one button tries again.",
    },
    {
      id: "disabled",
      note: "The arrow fades with the value. The label and the reason it is off stay readable.",
    },
    {
      id: "long-content",
      note: "Options wrap, because the end of a name can be what tells two apart. The field itself uses an ellipsis.",
    },
  ],
  leftOut: [
    {
      id: "pressed",
      reason:
        "Pressing the field opens the list, so open is the state to design.",
    },
    {
      id: "drag-over",
      reason: "Combobox takes a choice from a list. File Upload takes files.",
    },
    {
      id: "success",
      reason:
        "Every option in the list is valid, so choosing one needs no confirmation.",
    },
  ],
};

export type FileUploadStateId =
  | "default"
  | "hover"
  | "focus-visible"
  | "drag-over"
  | "loading"
  | "filled"
  | "error"
  | "success"
  | "disabled"
  | "long-content";

export const fileUploadStates: ComponentStates<FileUploadStateId> = {
  name: "File Upload",
  shown: [
    {
      id: "default",
      note: "Choosing comes first, because it works for everyone. The rules are visible before anyone picks a file.",
    },
    {
      id: "hover",
      note: "A stronger border around the whole area, because the whole area can be clicked.",
    },
    {
      id: "focus-visible",
      note: "The ring surrounds the full area. Enter or Space opens the file picker.",
    },
    {
      id: "drag-over",
      note: "Fill and a solid border say that letting go here will work.",
    },
    {
      id: "loading",
      note: "A number and a bar, because uploads can be slow. Cancel is always in reach.",
    },
    {
      id: "filled",
      name: "File attached",
      note: "A file saved earlier. The name and size confirm that it is the right one.",
    },
    {
      id: "error",
      note: "A wrong file never gets attached, and the message says what to choose. A failed upload keeps the file, so trying again takes one click.",
    },
    {
      id: "success",
      note: "Shown right after an upload, when people want to know that it worked.",
    },
    {
      id: "disabled",
      note: "The help text says what to do first, so the area is not a dead end.",
    },
    {
      id: "long-content",
      note: "Long names shorten in the middle, so the file type stays visible.",
    },
  ],
  leftOut: [
    {
      id: "pressed",
      reason:
        "Pressing opens the file picker right away, and the picker covers the page.",
    },
    {
      id: "open",
      reason: "The file picker belongs to the device, so its look is not ours.",
    },
    {
      id: "empty",
      reason: "No file yet is the default state.",
    },
  ],
};

/** In the order the picker lists them. */
export const componentStates = {
  button: buttonStates,
  "text-field": textFieldStates,
  combobox: comboboxStates,
  "file-upload": fileUploadStates,
};

export type ComponentId = keyof typeof componentStates;

export const componentIds = Object.keys(componentStates) as ComponentId[];
