import {
  Button,
  type ButtonVariant,
} from "@/components/specimens/button/button";
import type { ButtonStateId } from "@/content/states";

const labels: Record<ButtonVariant, { short: string; long: string }> = {
  primary: {
    short: "Save changes",
    long: "Save changes and notify everyone on the project",
  },
  secondary: {
    short: "Save draft",
    long: "Save as a draft for the design team",
  },
  quiet: { short: "Cancel", long: "Cancel and go back to projects" },
};

const variants: ButtonVariant[] = ["primary", "secondary", "quiet"];
const forced = new Set<ButtonStateId>(["hover", "focus-visible", "pressed"]);

export function ButtonSpecimen({ state }: { state: ButtonStateId }) {
  return variants.map((variant) => (
    <Button
      key={variant}
      variant={variant}
      loading={state === "loading"}
      disabled={state === "disabled"}
      data-force-state={forced.has(state) ? state : undefined}
    >
      {labels[variant][state === "long-content" ? "long" : "short"]}
    </Button>
  ));
}
