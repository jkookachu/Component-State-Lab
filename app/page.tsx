import { ButtonSpecimen } from "@/components/lab/button-specimen";
import { StateLedger } from "@/components/lab/state-ledger";
import { TryButton } from "@/components/lab/try-button";
import { buttonStates } from "@/content/states";
import styles from "./page.module.css";

const REPO_URL = "https://github.com/jkookachu/Component-State-Lab";

export default function Page() {
  return (
    <>
      <header className={styles.header}>
        <h1>Component State Lab</h1>
        <p>Every state of a component, side by side.</p>
        <a href={REPO_URL}>GitHub</a>
      </header>
      <div className={styles.layout}>
        {/* The picker and token controls join this panel in later phases. */}
        <aside className={styles.panel} aria-label="Component controls">
          <h2>Component</h2>
          <p>{buttonStates.name}</p>
        </aside>
        <main className={styles.main}>
          <TryButton />
          <StateLedger
            component={buttonStates}
            renderSpecimen={(state) => <ButtonSpecimen state={state} />}
          />
        </main>
      </div>
    </>
  );
}
