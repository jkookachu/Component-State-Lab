"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type DragEvent,
} from "react";
import styles from "./file-upload.module.css";

type OwnProps = {
  label: string;
  helpText?: string;
  /** The attached file, or null. */
  file: { name: string; size: number } | null;
  /**
   * Runs when files are chosen or dropped. Check them here: dropped files skip
   * `accept`, and more than one can be dropped at a time.
   */
  onSelect: (files: File[]) => void;
  /** Runs for both "Cancel" and "Remove". */
  onRemove: () => void;
  /** 0 to 100 while the file uploads. Leave it out the rest of the time. */
  progress?: number;
  successText?: string;
  errorText?: string;
  /** Adds a "Try again" button. Set it when the upload itself failed. */
  onRetry?: () => void;
};

export type FileUploadProps = OwnProps &
  Omit<
    ComponentPropsWithoutRef<"input">,
    keyof OwnProps | "multiple" | "onChange" | "title" | "type" | "value"
  >;

/** Rounds up, so a file just over a limit never looks like it fits. */
export function formatSize(bytes: number): string {
  if (bytes < 1_000_000) return `${Math.ceil(bytes / 1000)} KB`;
  return `${Math.ceil(bytes / 100_000) / 10} MB`;
}

/** The end holds the extension and the few characters before it. */
function splitName(name: string) {
  const characters = Array.from(name);
  const dot = characters.lastIndexOf(".");
  const extension = dot > 0 ? characters.length - dot : 0;
  const end = characters.length - Math.min(extension + 4, 12);
  return {
    start: characters.slice(0, Math.max(end, 0)).join(""),
    end: characters.slice(Math.max(end, 0)).join(""),
  };
}

const iconPaths = {
  upload: "M8 10.5v-8M4.75 5.5 8 2.25l3.25 3.25M2.5 10.5v3h11v-3",
  error: "M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13zM8 4.75v3.5M8 11.1v.1",
  success: "M2.5 8.5 6.25 12.25 13.5 4.5",
};

function Icon({ name }: { name: keyof typeof iconPaths }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d={iconPaths[name]} />
    </svg>
  );
}

export function FileUpload({
  label,
  helpText,
  file,
  onSelect,
  onRemove,
  progress,
  successText,
  errorText,
  onRetry,
  id,
  className,
  disabled = false,
  "aria-describedby": describedBy,
  ...rest
}: FileUploadProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = `${inputId}-label`;
  const promptId = `${inputId}-prompt`;
  const helpId = `${inputId}-help`;
  const messageId = `${inputId}-message`;

  const inputRef = useRef<HTMLInputElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const [dragging, setDragging] = useState(false);

  const uploading = file !== null && progress !== undefined;
  const canDrop = file === null && !disabled;
  const tone = errorText ? "error" : successText ? "success" : undefined;
  const message = errorText ?? successText;
  const descriptions =
    [describedBy, helpText && helpId, message && messageId]
      .filter(Boolean)
      .join(" ") || undefined;

  // The drop area and the file row replace each other. Without this, keyboard
  // focus would fall back to the top of the page each time.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (actionRef.current ?? inputRef.current)?.focus();
  });

  function handleDrag(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return;
    // Without this, the browser opens the file and leaves the page.
    event.preventDefault();
    event.dataTransfer.dropEffect = canDrop ? "copy" : "none";
    setDragging(canDrop);
  }

  function handleDrop(event: DragEvent) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setDragging(false);
    if (!canDrop) return;
    moveFocus.current = document.activeElement === inputRef.current;
    onSelect(Array.from(event.dataTransfer.files));
  }

  const name = file && splitName(file.name);

  return (
    <div
      className={[styles.field, className].filter(Boolean).join(" ")}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={(event) => {
        const goingTo = event.relatedTarget;
        if (goingTo instanceof Node && event.currentTarget.contains(goingTo)) {
          return;
        }
        setDragging(false);
      }}
      onDrop={handleDrop}
    >
      {file ? (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      ) : (
        <label id={labelId} htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      {helpText && (
        <p id={helpId} className={styles.help}>
          {helpText}
        </p>
      )}

      {file && name ? (
        <div
          role="group"
          aria-labelledby={labelId}
          aria-describedby={descriptions}
          className={styles.file}
          data-tone={errorText ? undefined : tone}
        >
          <div className={styles.details}>
            <span className={styles.hidden}>{file.name}</span>
            <span className={styles.name} title={file.name} aria-hidden="true">
              <span>{name.start}</span>
              <span>{name.end}</span>
            </span>
            <span className={styles.size}>
              {uploading
                ? `${Math.floor(progress)}% of ${formatSize(file.size)}`
                : formatSize(file.size)}
            </span>
          </div>
          {!disabled && (
            // One button for both jobs, so focus stays put when an upload ends.
            <button
              ref={actionRef}
              type="button"
              className={styles.action}
              aria-label={
                uploading
                  ? `Cancel upload of ${file.name}`
                  : `Remove ${file.name}`
              }
              onClick={() => {
                moveFocus.current = true;
                onRemove();
              }}
            >
              {uploading ? "Cancel" : "Remove"}
            </button>
          )}
          {uploading && (
            <div
              role="progressbar"
              aria-label={`Uploading ${file.name}`}
              aria-valuenow={Math.floor(progress)}
              className={styles.progress}
            >
              <div style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      ) : (
        <div className={styles.drop}>
          {/* A real file input, invisible, on top of the whole area. It brings
              its own click, keyboard, and screen reader behavior. */}
          <input
            {...rest}
            ref={inputRef}
            type="file"
            id={inputId}
            className={styles.input}
            disabled={disabled}
            // Stops the browser from showing "No file chosen" on hover.
            title=""
            aria-labelledby={`${labelId} ${promptId}`}
            aria-describedby={descriptions}
            aria-invalid={errorText ? true : undefined}
            data-dragging={dragging || undefined}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              // Lets the same file be chosen again after a problem.
              event.target.value = "";
              if (files.length === 0) return;
              moveFocus.current = true;
              onSelect(files);
            }}
          />
          <div className={styles.surface}>
            <Icon name="upload" />
            <span id={promptId}>
              <span className={styles.choose}>Choose a file</span>{" "}
              <span className={styles.orDrop}>or drop it here</span>
            </span>
          </div>
        </div>
      )}

      {/* Both live regions are always in the page, so screen readers announce
          them when they fill. */}
      <div className={styles.messages}>
        <p
          id={messageId}
          role="status"
          className={styles.message}
          data-tone={tone}
        >
          {message && tone && (
            <>
              <Icon name={tone} />
              <span>{message}</span>
            </>
          )}
        </p>
        {errorText && onRetry && (
          <button
            type="button"
            className={styles.action}
            onClick={() => {
              moveFocus.current = true;
              onRetry();
            }}
          >
            Try again
          </button>
        )}
      </div>
      {/* Says that the upload began. Reading out every percent would never
          stop talking. */}
      <p role="status" className={styles.hidden}>
        {uploading ? `Uploading ${file.name}` : ""}
      </p>
    </div>
  );
}
