"use client";

import {
  FileUpload,
  type FileUploadProps,
} from "@/components/specimens/file-upload/file-upload";
import type { FileUploadStateId } from "@/content/states";
import styles from "./file-upload-specimen.module.css";

const ignore = () => {};

const example: FileUploadProps = {
  label: "Receipt",
  helpText: "PDF, JPG, or PNG. Up to 5 MB.",
  file: null,
  onSelect: ignore,
  onRemove: ignore,
};

const file = { name: "team-lunch.pdf", size: 1_240_000 };

/** Error has two versions, because a file and an upload fail differently. */
const specimens: Record<FileUploadStateId, readonly FileUploadProps[]> = {
  default: [example],
  hover: [example],
  "focus-visible": [example],
  "drag-over": [example],
  loading: [{ ...example, file, progress: 45 }],
  filled: [{ ...example, file }],
  error: [
    {
      ...example,
      errorText: "team-lunch.docx will not work. Choose a PDF, JPG, or PNG.",
    },
    {
      ...example,
      file,
      errorText: "The upload stopped partway.",
      onRetry: ignore,
    },
  ],
  success: [{ ...example, file, successText: "Receipt uploaded." }],
  disabled: [{ ...example, helpText: "Add an expense first.", disabled: true }],
  "long-content": [
    {
      ...example,
      label: "Receipt, invoice, or signed statement for this expense",
      file: {
        name: "Reimbursement request for the spring offsite, final signed copy.pdf",
        size: 4_830_000,
      },
    },
  ],
};

const forcedStates = new Set<FileUploadStateId>([
  "hover",
  "focus-visible",
  "drag-over",
]);

export function FileUploadSpecimen({ state }: { state: FileUploadStateId }) {
  return (
    <div
      className={styles.stack}
      data-several={specimens[state].length > 1 || undefined}
    >
      {specimens[state].map((props, index) => (
        <FileUpload
          key={index}
          {...props}
          data-force-state={forcedStates.has(state) ? state : undefined}
        />
      ))}
    </div>
  );
}
