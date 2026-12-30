import type { ReactNode } from "react";
import {
  stateNames,
  type ComponentStates,
  type StateId,
} from "@/content/states";
import { themes } from "@/lib/tokens/tokens";
import { ContrastBadge } from "./contrast-badge";
import styles from "./state-ledger.module.css";
import { ThemeViewControl, ThemeViewScope } from "./theme-view";

type StateLedgerProps<Shown extends StateId> = {
  component: ComponentStates<Shown>;
  renderSpecimen: (state: Shown) => ReactNode;
};

export function StateLedger<Shown extends StateId>({
  component,
  renderSpecimen,
}: StateLedgerProps<Shown>) {
  return (
    <section className={styles.section} aria-labelledby="states-heading">
      <div className={styles.head}>
        <h2 id="states-heading">{component.name} states</h2>
        <ThemeViewControl />
      </div>

      <ThemeViewScope>
        <div className={styles.columns} aria-hidden="true">
          <span data-column="light">Light</span>
          <span data-column="dark">Dark</span>
        </div>

        <ul className={styles.ledger} role="list">
          {component.shown.map(({ id, note, name }) => (
            <li key={id} className={styles.row} data-state={id}>
              <div className={styles.text}>
                <h3>{name ?? stateNames[id]}</h3>
                <p>{note}</p>
              </div>
              {themes.map((theme) => (
                <div
                  key={theme}
                  className={`${styles.band} specimen-surface`}
                  data-theme={theme}
                >
                  {/* Inert, so nobody has to tab through dozens of fake
                    controls. The heading and note carry the content. */}
                  <div className={styles.specimen} inert>
                    {renderSpecimen(id)}
                  </div>
                  <ContrastBadge theme={theme} state={id} />
                </div>
              ))}
            </li>
          ))}
        </ul>
      </ThemeViewScope>

      <details className={styles.leftOut}>
        <summary>States we left out</summary>
        <dl>
          {component.leftOut.map(({ id, reason }) => (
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
