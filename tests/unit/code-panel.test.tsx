import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CodePanel } from "@/components/lab/code-panel";
import { ComponentPicker } from "@/components/lab/component-picker";
import { LabProvider } from "@/components/lab/lab-provider";
import { TokenPanel } from "@/components/lab/token-panel";
import { readSources } from "@/lib/code/read-sources";

const sources = readSources();
const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue();
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

function setup() {
  render(
    <LabProvider>
      <ComponentPicker />
      <TokenPanel />
      <CodePanel sources={sources} />
    </LabProvider>,
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });
const panel = () => screen.getByRole("tabpanel");
const copy = () =>
  act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  });

test("arrows, Home, and End move between tabs, and wrap", () => {
  setup();
  const press = (key: string) =>
    fireEvent.keyDown(document.activeElement ?? document.body, { key });
  tab("Component").focus();
  for (const [key, name] of [
    ["ArrowRight", "Styles"],
    ["End", "Tokens"],
    ["ArrowRight", "Component"],
    ["ArrowLeft", "Tokens"],
    ["Home", "Component"],
  ] as const) {
    press(key);
    expect(tab(name)).toHaveFocus();
    expect(tab(name)).toHaveAttribute("aria-selected", "true");
    expect(panel()).toHaveAccessibleName(name);
    expect(screen.getAllByRole("tab", { selected: true })).toHaveLength(1);
  }
});

test("copies exactly the file on screen, and says so for a moment", async () => {
  setup();
  await copy();
  expect(writeText).toHaveBeenLastCalledWith(sources.combobox.tsx);
  expect(screen.getByText("Copied combobox.tsx.")).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(4000));
  expect(screen.queryByText(/^Copied/)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("radio", { name: "Button" }));
  fireEvent.click(tab("Styles"));
  await copy();
  expect(writeText).toHaveBeenLastCalledWith(sources.button.css);
  expect(screen.getByText("Copied button.module.css.")).toBeInTheDocument();
});

test("the tokens tab follows the visitor's tokens", async () => {
  setup();
  fireEvent.click(tab("Tokens"));
  fireEvent.click(screen.getByRole("button", { name: "Civic" }));
  await copy();
  const copied = writeText.mock.lastCall?.[0] ?? "";
  expect(copied).toContain("--color-accent: #1b4a9c;");
  expect(copied).toContain("--radius: 0px;");
  expect(copied).toContain('"Public Sans"');
  expect(panel().textContent).toBe(copied);
});

test.each([
  ["is refused", { writeText: () => Promise.reject(new Error("denied")) }],
  ["does not exist", undefined],
])("when the clipboard %s, selects the code instead", async (_, clipboard) => {
  vi.stubGlobal("navigator", { ...navigator, clipboard });
  setup();
  await copy();
  expect(
    screen.getByText("Press Ctrl+C or Cmd+C to copy."),
  ).toBeInTheDocument();
  // Stays, because the visitor still has to press the keys.
  act(() => vi.advanceTimersByTime(60_000));
  expect(
    screen.getByText("Press Ctrl+C or Cmd+C to copy."),
  ).toBeInTheDocument();
  expect(panel()).toHaveFocus();
  expect(window.getSelection()?.toString()).toBe(sources.combobox.tsx);
});
