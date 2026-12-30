import type { ReactNode } from "react";
import { stateNames, type ComponentStates, type StateId } from "@/content/states";
import styles from "./state-ledger.module.css";

const themes = ["light", "dark"] as const;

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
      <h2 id="states-heading">{component.name} states</h2>

      <div className={styles.columns} aria-hidden="true">
        <span>Light</span>
        <span>Dark</span>
      </div>

      <ul className={styles.ledger} role="list">
        {component.shown.map(({ id, note }) => (
          <li key={id} className={styles.row} data-state={id}>
            <div className={styles.text}>
              <h3>{stateNames[id]}</h3>
              <p>{note}</p>
            </div>
            {themes.map((theme) => (
              // Inert, so nobody has to tab through dozens of fake controls.
              // The heading and note above carry the content.
              <div key={theme} className={styles.band} data-theme={theme} inert>
                <div className={styles.specimen}>{renderSpecimen(id)}</div>
              </div>
            ))}
          </li>
        ))}
      </ul>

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
