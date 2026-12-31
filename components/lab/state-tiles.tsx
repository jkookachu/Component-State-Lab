import type { ReactNode } from "react";
import {
  componentStates,
  stateNames,
  type ComponentId,
  type StateId,
} from "@/content/states";
import { themes } from "@/lib/tokens/tokens";
import { ContrastBadge } from "./contrast-badge";
import styles from "./state-tiles.module.css";
import { ThemeViewControl, ThemeViewScope } from "./theme-view";
import { Tile } from "./tile";

type StateTilesProps = {
  component: ComponentId;
  specimens: Partial<Record<StateId, ReactNode>>;
};

/** Every state at a glance. Choosing one holds it on the stage. */
export function StateTiles({ component, specimens }: StateTilesProps) {
  const { name, shown, leftOut } = componentStates[component];
  const states: readonly { id: StateId; name?: string }[] = shown;
  return (
    <section className={styles.section} aria-labelledby="states-heading">
      <div className={styles.head}>
        <h2 id="states-heading">{name} states</h2>
        <p>Choose one to hold it on the stage.</p>
        <ThemeViewControl />
      </div>

      <ThemeViewScope>
        <ul className={styles.tiles} role="list">
          {states.map(({ id, name: ownName }) => (
            <Tile key={id} state={id} name={ownName ?? stateNames[id]}>
              {themes.map((theme) => (
                <div
                  key={theme}
                  className={`${styles.band} specimen-surface`}
                  data-theme={theme}
                >
                  {/* Inert, so nobody has to tab through dozens of fake
                      controls. The button on the tile is the real one. */}
                  <div className={styles.specimen} inert>
                    {specimens[id]}
                  </div>
                  <ContrastBadge theme={theme} state={id} />
                </div>
              ))}
            </Tile>
          ))}
        </ul>
      </ThemeViewScope>

      <details className={styles.leftOut}>
        <summary>States we left out</summary>
        <dl>
          {leftOut.map(({ id, reason }) => (
            <div key={id}>
              <dt>{stateNames[id]}</dt>
              <dd>{reason}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
