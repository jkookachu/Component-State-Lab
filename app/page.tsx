import { ButtonSpecimen } from "@/components/lab/button-specimen";
import { ComboboxSpecimen } from "@/components/lab/combobox-specimen";
import { CodePanel } from "@/components/lab/code-panel";
import {
  ComponentPicker,
  ComponentView,
} from "@/components/lab/component-picker";
import { ContrastSummary } from "@/components/lab/contrast-summary";
import { FileUploadSpecimen } from "@/components/lab/file-upload-specimen";
import { LabProvider } from "@/components/lab/lab-provider";
import { StateLedger } from "@/components/lab/state-ledger";
import { TextFieldSpecimen } from "@/components/lab/text-field-specimen";
import { TokenPanel } from "@/components/lab/token-panel";
import { TokenSheet } from "@/components/lab/token-sheet";
import { TryButton } from "@/components/lab/try-button";
import { TryCombobox } from "@/components/lab/try-combobox";
import { TryFileUpload } from "@/components/lab/try-file-upload";
import { TryTextField } from "@/components/lab/try-text-field";
import { componentStates } from "@/content/states";
import { readSources } from "@/lib/code/read-sources";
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
          <ComponentPicker />
          <TokenSheet>
            <div className={styles.controls}>
              <TokenPanel />
            </div>
            <div className={styles.contrast}>
              <ContrastSummary />
            </div>
          </TokenSheet>
        </aside>
        <main className={styles.view}>
          <ComponentView
            views={{
              button: (
                <div className={styles.view}>
                  <TryButton />
                  <StateLedger
                    component={componentStates.button}
                    renderSpecimen={(state) => <ButtonSpecimen state={state} />}
                  />
                </div>
              ),
              "text-field": (
                <div className={styles.view}>
                  <TryTextField />
                  <StateLedger
                    component={componentStates["text-field"]}
                    renderSpecimen={(state) => (
                      <TextFieldSpecimen state={state} />
                    )}
                  />
                </div>
              ),
              combobox: (
                <div className={styles.view}>
                  <TryCombobox />
                  <StateLedger
                    component={componentStates.combobox}
                    renderSpecimen={(state) => (
                      <ComboboxSpecimen state={state} />
                    )}
                  />
                </div>
              ),
              "file-upload": (
                <div className={styles.view}>
                  <TryFileUpload />
                  <StateLedger
                    component={componentStates["file-upload"]}
                    renderSpecimen={(state) => (
                      <FileUploadSpecimen state={state} />
                    )}
                  />
                </div>
              ),
            }}
          />
          <CodePanel sources={readSources()} />
        </main>
      </div>
    </LabProvider>
  );
}
