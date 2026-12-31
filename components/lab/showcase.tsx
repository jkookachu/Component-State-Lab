import type { ReactNode } from "react";
import {
  componentStates,
  type ComponentId,
  type StateId,
} from "@/content/states";
import { LiveStateProvider } from "./live-state";
import styles from "./showcase.module.css";
import { Stage } from "./stage";
import { StateTiles } from "./state-tiles";

type ShowcaseProps = {
  component: ComponentId;
  demo: ReactNode;
  editable: ReactNode;
  /** One for each state in the list for this component. */
  specimens: Partial<Record<StateId, ReactNode>>;
};

/** One component: its stage, then a tile for each state. */
export function Showcase({
  component,
  demo,
  editable,
  specimens,
}: ShowcaseProps) {
  return (
    <LiveStateProvider>
      <div className={styles.showcase}>
        <Stage {...{ component, demo, editable, specimens }} />
        <StateTiles component={component} specimens={specimens} />
      </div>
    </LiveStateProvider>
  );
}

/** Builds the specimens from a component's own list, so none can be missed. */
export function specimensFor<Id extends ComponentId>(
  component: Id,
  render: (
    state: (typeof componentStates)[Id]["shown"][number]["id"],
  ) => ReactNode,
): Partial<Record<StateId, ReactNode>> {
  const shown: readonly { id: Parameters<typeof render>[0] }[] =
    componentStates[component].shown;
  return Object.fromEntries(shown.map(({ id }) => [id, render(id)]));
}
