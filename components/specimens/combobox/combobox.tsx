"use client";

import {
  useEffect,
  useId,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from "react";
import styles from "./combobox.module.css";

export type ComboboxOption = { id: string; label: string };

type OwnProps = {
  label: string;
  helpText?: string;
  /** The chosen option, or null. */
  value: ComboboxOption | null;
  onChange: (value: ComboboxOption | null) => void;
  /** The matches to list. Filter or fetch them in `onSearch`. */
  options: readonly ComboboxOption[];
  /** Runs when the list opens and each time the text changes. */
  onSearch: (text: string) => void;
  loading?: boolean;
  loadingText?: string;
  emptyText?: string;
  errorText?: string;
  /**
   * Set this when the options failed to load. It adds a "Try again" button,
   * and the field is not marked invalid, because the answer is not wrong.
   */
  onRetry?: () => void;
  /** Starting text that is not a chosen option yet. */
  defaultText?: string;
  defaultOpen?: boolean;
};

export type ComboboxProps = OwnProps &
  Omit<
    ComponentPropsWithRef<"input">,
    | keyof OwnProps
    | "defaultValue"
    | "onBlur"
    | "onClick"
    | "onKeyDown"
    | "role"
    | "type"
  >;

export function Combobox({
  label,
  helpText,
  value,
  onChange,
  options,
  onSearch,
  loading = false,
  loadingText = "Loading",
  emptyText = "No results",
  errorText,
  onRetry,
  defaultText,
  defaultOpen = false,
  id,
  className,
  disabled,
  "aria-describedby": describedBy,
  ...rest
}: ComboboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const labelId = `${inputId}-label`;
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;
  const listId = `${inputId}-list`;
  const optionId = (option: ComboboxOption) => `${inputId}-option-${option.id}`;

  const [open, setOpen] = useState(defaultOpen);
  // Text being typed. Null means the field shows the chosen option.
  const [draft, setDraft] = useState<string | null>(defaultText ?? null);
  const [active, setActive] = useState<{
    id: string;
    byKeyboard: boolean;
  } | null>(null);

  const text = draft ?? value?.label ?? "";
  const failedToLoad = Boolean(errorText && onRetry);
  const isOpen = open && !disabled && !failedToLoad;
  const hasList = isOpen && options.length > 0;
  // Found by id, so new options can never leave the wrong one active.
  const activeIndex = hasList
    ? options.findIndex((option) => option.id === active?.id)
    : -1;
  const activeOption = options[activeIndex];
  const activeId = activeOption && optionId(activeOption);

  useEffect(() => {
    // Not for the pointer, or the list would move while someone aims at it.
    if (activeId && active?.byKeyboard) {
      document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
    }
  }, [activeId, active?.byKeyboard]);

  let popupText = "";
  if (isOpen && !hasList) popupText = loading ? loadingText : emptyText;

  // Announced after each search. Focus never leaves the input, so nothing
  // else would tell a screen reader user that the list has changed.
  let announcement = popupText;
  if (hasList && !loading) {
    announcement = `${options.length} ${options.length === 1 ? "result" : "results"}`;
  }

  function show() {
    setOpen(true);
    onSearch(draft ?? "");
  }

  function close() {
    setOpen(false);
    setActive(null);
  }

  function choose(option: ComboboxOption) {
    onChange(option);
    setDraft(null);
    close();
  }

  function changeText(next: string) {
    setDraft(next);
    setActive(null);
    setOpen(true);
    if (next === "") onChange(null);
    onSearch(next);
  }

  function activate(option: ComboboxOption | undefined) {
    if (option) setActive({ id: option.id, byKeyboard: true });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter and the arrows belong to the input method while it is composing.
    if (event.nativeEvent.isComposing) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (isOpen) {
          activate(options[(activeIndex + 1) % options.length]);
        } else {
          show();
          if (!event.altKey) {
            activate(
              options.find((option) => option.id === value?.id) ?? options[0],
            );
          }
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        if (isOpen) activate(options.at(Math.max(activeIndex, 0) - 1));
        else {
          show();
          activate(options.at(-1));
        }
        break;
      case "Enter":
        if (activeOption) {
          event.preventDefault();
          choose(activeOption);
        }
        break;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          close();
        } else if (text !== "") {
          event.preventDefault();
          setDraft(null);
          onChange(null);
        }
        break;
      case "ArrowLeft":
      case "ArrowRight":
      case "Home":
      case "End":
        // These move the text cursor, so attention is back in the field.
        setActive(null);
        break;
    }
  }

  return (
    <div
      className={[styles.field, className].filter(Boolean).join(" ")}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        // Unfinished text goes back to the last choice.
        setDraft(null);
        close();
      }}
    >
      <label htmlFor={inputId} id={labelId} className={styles.label}>
        {label}
      </label>
      {helpText && (
        <p id={helpId} className={styles.help}>
          {helpText}
        </p>
      )}
      <div className={styles.control}>
        <input
          autoComplete="off"
          spellCheck={false}
          {...rest}
          type="text"
          role="combobox"
          id={inputId}
          className={styles.input}
          disabled={disabled}
          value={text}
          onChange={(event) => changeText(event.target.value)}
          onClick={() => {
            if (!open) show();
          }}
          onKeyDown={handleKeyDown}
          aria-autocomplete="list"
          aria-expanded={hasList}
          aria-controls={hasList ? listId : undefined}
          aria-activedescendant={activeId}
          aria-invalid={errorText && !failedToLoad ? true : undefined}
          aria-describedby={
            [describedBy, helpText && helpId, errorText && errorId]
              .filter(Boolean)
              .join(" ") || undefined
          }
        />
        <svg
          className={styles.indicator}
          data-loading={loading || undefined}
          data-open={isOpen || undefined}
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d={
              loading ? "M8 1.5A6.5 6.5 0 1 0 14.5 8" : "m3.5 6 4.5 4.5L12.5 6"
            }
          />
        </svg>
        {isOpen && (
          <div
            className={styles.popup}
            // Keeps focus in the input when the list is clicked or scrolled.
            onMouseDown={(event) => event.preventDefault()}
          >
            {hasList ? (
              <ul id={listId} role="listbox" aria-labelledby={labelId}>
                {options.map((option) => (
                  <li
                    key={option.id}
                    id={optionId(option)}
                    role="option"
                    className={styles.option}
                    aria-selected={option.id === value?.id}
                    data-active={option.id === activeOption?.id || undefined}
                    onPointerMove={() => {
                      if (option.id !== activeOption?.id) {
                        setActive({ id: option.id, byKeyboard: false });
                      }
                    }}
                    onClick={() => choose(option)}
                  >
                    <span>{option.label}</span>
                    {option.id === value?.id && (
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M2.5 8.5 6.25 12.25 13.5 4.5" />
                      </svg>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              // Hidden here because the live region below already says it.
              <p className={styles.popupText} aria-hidden="true">
                {popupText}
              </p>
            )}
          </div>
        )}
      </div>
      {/* Both live regions are always in the page, so screen readers announce
          them when they fill. */}
      <div className={styles.message}>
        <p id={errorId} role="status" className={styles.error}>
          {errorText && (
            <>
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13zM8 4.75v3.5M8 11.1v.1" />
              </svg>
              <span>{errorText}</span>
            </>
          )}
        </p>
        {errorText && onRetry && (
          <button
            type="button"
            className={styles.retry}
            onClick={() => {
              // The button is about to go away, so move focus first.
              document.getElementById(inputId)?.focus();
              setOpen(true);
              onRetry();
            }}
          >
            Try again
          </button>
        )}
      </div>
      <p role="status" className={styles.announcement}>
        {announcement}
      </p>
    </div>
  );
}
