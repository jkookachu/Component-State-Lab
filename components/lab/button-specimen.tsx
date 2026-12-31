import {
  Button,
  type ButtonVariant,
} from "@/components/specimens/button/button";
import type { ButtonStateId } from "@/content/states";
import styles from "./button-specimen.module.css";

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

const allVariants: ButtonVariant[] = ["primary", "secondary", "quiet"];
const forced = new Set<ButtonStateId>(["hover", "focus-visible", "pressed"]);

export function ButtonSpecimen({
  state,
  variants = allVariants,
}: {
  state: ButtonStateId;
  variants?: ButtonVariant[];
}) {
  const buttons = variants.map((variant) => (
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
  // Too narrow for one line, or there would be nothing to see.
  return state === "long-content" ? (
    <div className={styles.narrow}>{buttons}</div>
  ) : (
    buttons
  );
}
