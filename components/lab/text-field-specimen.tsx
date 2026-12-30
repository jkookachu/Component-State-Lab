import {
  TextField,
  type TextFieldProps,
} from "@/components/specimens/text-field/text-field";
import type { TextFieldStateId } from "@/content/states";

const example = {
  label: "Username",
  helpText: "Lowercase letters, numbers, and hyphens.",
};

const specimens: Record<TextFieldStateId, TextFieldProps> = {
  default: example,
  hover: example,
  "focus-visible": example,
  filled: { ...example, defaultValue: "mika-tan" },
  loading: {
    ...example,
    defaultValue: "mika-tan",
    loading: true,
    loadingText: "Checking if this name is free",
  },
  error: {
    ...example,
    defaultValue: "Mika Tan",
    errorText: "Remove the space and capital letters.",
  },
  success: {
    ...example,
    defaultValue: "mika-tan",
    successText: "mika-tan is free.",
  },
  disabled: {
    ...example,
    helpText: "Only an admin can change this.",
    defaultValue: "mika-tan",
    disabled: true,
  },
  "long-content": {
    label: "Username shown on your public profile and in team mentions",
    helpText:
      "Lowercase letters, numbers, and hyphens. People will type this to find you, so keep it easy to spell.",
    defaultValue: "the-design-systems-and-accessibility-guild-lead",
  },
};

export function TextFieldSpecimen({ state }: { state: TextFieldStateId }) {
  const isForced = state === "hover" || state === "focus-visible";
  return (
    <TextField
      {...specimens[state]}
      autoComplete="off"
      data-force-state={isForced ? state : undefined}
    />
  );
}
