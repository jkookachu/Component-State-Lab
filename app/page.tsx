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
import { Showcase, specimensFor } from "@/components/lab/showcase";
import { TextFieldSpecimen } from "@/components/lab/text-field-specimen";
import { TokenPanel } from "@/components/lab/token-panel";
import { TokenSheet } from "@/components/lab/token-sheet";
import { TryButton } from "@/components/lab/try-button";
import { TryCombobox } from "@/components/lab/try-combobox";
import { TryFileUpload } from "@/components/lab/try-file-upload";
import { TryTextField } from "@/components/lab/try-text-field";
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
                <Showcase
                  component="button"
                  demo={<TryButton />}
                  editable={
                    <ButtonSpecimen state="default" variants={["primary"]} />
                  }
                  specimens={specimensFor("button", (state) => (
                    <ButtonSpecimen state={state} />
                  ))}
                />
              ),
              "text-field": (
                <Showcase
                  component="text-field"
                  demo={<TryTextField />}
                  // Focus is where a field shows its accent.
                  editable={<TextFieldSpecimen state="focus-visible" />}
                  specimens={specimensFor("text-field", (state) => (
                    <TextFieldSpecimen state={state} />
                  ))}
                />
              ),
              combobox: (
                <Showcase
                  component="combobox"
                  demo={<TryCombobox />}
                  editable={<ComboboxSpecimen state="focus-visible" />}
                  specimens={specimensFor("combobox", (state) => (
                    <ComboboxSpecimen state={state} />
                  ))}
                />
              ),
              "file-upload": (
                <Showcase
                  component="file-upload"
                  demo={<TryFileUpload />}
                  editable={<FileUploadSpecimen state="default" />}
                  specimens={specimensFor("file-upload", (state) => (
                    <FileUploadSpecimen state={state} />
                  ))}
                />
              ),
            }}
          />
          <CodePanel sources={readSources()} />
        </main>
      </div>
    </LabProvider>
  );
}
