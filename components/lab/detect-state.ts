import type { ComponentId, StateId } from "@/content/states";

/**
 * Names the state a live component is in, from what it already tells the
 * browser and screen readers. The components do not know they are watched.
 */
export function detectState(root: Element, component: ComponentId): StateId {
  const has = (selector: string) => root.querySelector(selector) !== null;

  if (component === "button") {
    if (has("button[data-loading]")) return "loading";
    if (has("button:active:not(:disabled)")) return "pressed";
    if (has("button:focus-visible")) return "focus-visible";
    if (has("button:hover:not(:disabled)")) return "hover";
    return "default";
  }

  // A failed load or upload is not the visitor's mistake, so the field is not
  // marked invalid. It offers another try instead.
  const offersRetry = [...root.querySelectorAll("button")].some(
    (button) => button.textContent === "Try again",
  );
  if (has("input[data-dragging]")) return "drag-over";
  if (has('[aria-invalid="true"]') || offersRetry) return "error";
  if (has('[role="progressbar"], [data-tone="loading"], svg[data-loading]'))
    return "loading";
  if (has("svg[data-open]")) return has('[role="listbox"]') ? "open" : "empty";
  if (has('[data-tone="success"]')) return "success";
  if (has("input:focus-visible")) return "focus-visible";
  if (has("input:hover")) return "hover";
  const input = root.querySelector("input");
  return input && input.type !== "file" && input.value ? "filled" : "default";
}
