"use client";

import { useEffect, useState } from "react";
import {
  FileUpload,
  formatSize,
} from "@/components/specimens/file-upload/file-upload";
import { Segmented } from "./segmented";
import { TryIt } from "./try-it";
import styles from "./try-it.module.css";

const LIMIT_BYTES = 5_000_000;
const STEP_MS = 100;
const STEP_PERCENT = 4;
const STOPS_AT_PERCENT = 60;

type Upload = {
  file: File;
  status: "uploading" | "done" | "failed";
  progress: number;
  willFail: boolean;
};

type Outcome = "works" | "fails";

const outcomes: ReadonlyArray<{ value: Outcome; label: string }> = [
  { value: "works", label: "Works" },
  { value: "fails", label: "Fails" },
];

const captions: Record<Outcome, string> = {
  works: "The upload is simulated. Your file never leaves this browser.",
  fails:
    "The upload is simulated and will stop once. Your file never leaves this browser.",
};

/** What is wrong with the files, or null if there is one good file. */
export function findFileProblem(
  files: ReadonlyArray<{ name: string; size: number }>,
): string | null {
  const [file, ...others] = files;
  if (!file) return "Choose a file.";
  if (others.length > 0) return "Choose one file at a time.";
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) {
    return `${file.name} will not work. Choose a PDF, JPG, or PNG.`;
  }
  if (file.size > LIMIT_BYTES) {
    return `${file.name} is ${formatSize(file.size)}. Choose a file up to ${formatSize(LIMIT_BYTES)}.`;
  }
  return null;
}

/** Moves a pretend upload one step along. Nothing is read or sent. */
function advance(upload: Upload): Upload {
  const progress = upload.progress + STEP_PERCENT;
  if (upload.willFail && progress >= STOPS_AT_PERCENT) {
    return { ...upload, status: "failed" };
  }
  if (progress >= 100) return { ...upload, status: "done", progress: 100 };
  return { ...upload, progress };
}

export function TryFileUpload() {
  const [upload, setUpload] = useState<Upload | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome>("works");

  useEffect(() => {
    if (upload?.status !== "uploading") return;
    const timer = setTimeout(() => setUpload(advance(upload)), STEP_MS);
    return () => clearTimeout(timer);
  }, [upload]);

  function select(files: File[]) {
    const nextProblem = findFileProblem(files);
    const [file] = files;
    setProblem(nextProblem);
    if (nextProblem || !file) return;
    setUpload({
      file,
      status: "uploading",
      progress: 0,
      willFail: outcome === "fails",
    });
  }

  const failed = upload?.status === "failed";

  return (
    <TryIt
      caption={captions[outcome]}
      control={
        <Segmented
          legend="Upload"
          options={outcomes}
          value={outcome}
          onChange={setOutcome}
          inline
        />
      }
    >
      <div className={`${styles.field} ${styles.tall}`}>
        <FileUpload
          label="Receipt"
          helpText="PDF, JPG, or PNG. Up to 5 MB."
          accept=".pdf,.jpg,.jpeg,.png"
          file={upload?.file ?? null}
          onSelect={select}
          onRemove={() => setUpload(null)}
          progress={
            upload?.status === "uploading" ? upload.progress : undefined
          }
          successText={
            upload?.status === "done" ? "Receipt uploaded." : undefined
          }
          errorText={
            failed ? "The upload stopped partway." : (problem ?? undefined)
          }
          onRetry={
            failed
              ? () =>
                  setUpload({
                    ...upload,
                    status: "uploading",
                    progress: 0,
                    willFail: false,
                  })
              : undefined
          }
        />
      </div>
    </TryIt>
  );
}
