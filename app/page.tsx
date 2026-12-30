import { ButtonSpecimen } from "@/components/lab/button-specimen";
import { ContrastSummary } from "@/components/lab/contrast-summary";
import { LabProvider } from "@/components/lab/lab-provider";
import { StateLedger } from "@/components/lab/state-ledger";
import { TokenPanel } from "@/components/lab/token-panel";
import { TryButton } from "@/components/lab/try-button";
import { buttonStates } from "@/content/states";
import styles from "./page.module.css";

const REPO_URL = "https://github.com/jkookachu/Component-State-Lab";

export default function Page() {
  return (
    <LabProvider>
      <header className={styles.header}>
        <h1>Component State Lab</h1>
        <p>Every state of a component, side by side.</p>
        <a href={REPO_URL}>GitHub</a>
      </header>
      <div className={styles.layout}>
        <aside className={styles.panel} aria-label="Controls">
          <div className={styles.controls}>
            {/* The component picker arrives with the next component. */}
            <div>
              <h2>Component</h2>
              <p>{buttonStates.name}</p>
            </div>
            <TokenPanel />
          </div>
          <div className={styles.contrast}>
            <ContrastSummary />
          </div>
        </aside>
        <main className={styles.main}>
          <TryButton />
          <StateLedger
            component={buttonStates}
            renderSpecimen={(state) => <ButtonSpecimen state={state} />}
          />
        </main>
      </div>
    </LabProvider>
  );
}
