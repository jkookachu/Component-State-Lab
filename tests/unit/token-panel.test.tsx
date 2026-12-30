import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ContrastSummary } from "@/components/lab/contrast-summary";
import { LabProvider } from "@/components/lab/lab-provider";
import { TokenPanel } from "@/components/lab/token-panel";

const Specimen = vi.fn(() => <p>Specimen</p>);

function setup() {
  Specimen.mockClear();
  const { container } = render(
    <LabProvider>
      <TokenPanel />
      <ContrastSummary />
      <Specimen />
    </LabProvider>,
  );
  const css = () => container.querySelector("style")?.textContent ?? "";
  return { css, user: userEvent.setup() };
}

const hexField = () => screen.getByRole("textbox", { name: "Hex value" });

test("a token change updates the CSS without re-rendering specimens", async () => {
  const { css, user } = setup();
  expect(css()).toContain("--radius: 6px");
  fireEvent.change(screen.getByRole("slider", { name: "Corner radius" }), {
    target: { value: "18" },
  });
  await user.click(screen.getByRole("radio", { name: "Roomy" }));

  expect(css()).toContain("--radius: 18px");
  expect(css()).toContain("--control-height: 3rem");
  expect(Specimen).toHaveBeenCalledTimes(1);
});

test("hex field applies valid colors and explains invalid ones", async () => {
  const { css, user } = setup();
  await user.clear(hexField());
  await user.type(hexField(), "#12");
  expect(css()).toContain("--color-accent: #0d6670");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();

  await user.tab();
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a hex color");
  expect(hexField()).toHaveAttribute("aria-invalid", "true");

  await user.clear(hexField());
  await user.type(hexField(), "1B4A9C");
  expect(css()).toContain("--color-accent: #1b4a9c");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  await user.tab();
  expect(hexField()).toHaveValue("#1b4a9c");
});

test("presets apply, show as pressed, and reset returns to Studio", async () => {
  const { css, user } = setup();
  const preset = (name: string) => screen.getByRole("button", { name });
  expect(preset("Studio")).toHaveAttribute("aria-pressed", "true");

  await user.click(preset("Civic"));
  expect(css()).toContain("--radius: 0px");
  expect(preset("Civic")).toHaveAttribute("aria-pressed", "true");

  await user.click(screen.getByRole("radio", { name: "Warm" }));
  expect(preset("Civic")).toHaveAttribute("aria-pressed", "false");

  await user.click(preset("Reset"));
  expect(preset("Studio")).toHaveAttribute("aria-pressed", "true");
});

test("Fix it moves the accent, shows both colors, and keeps focus", async () => {
  const { user } = setup();
  await user.clear(hexField());
  await user.type(hexField(), "#ffd400");
  const summary = within(
    screen.getByRole("region", { name: "Contrast checks" }),
  );
  expect(summary.getByRole("status")).toHaveTextContent("more contrast");

  await user.click(summary.getByRole("button", { name: "Fix it" }));

  expect(summary.getByRole("status")).toHaveTextContent(
    "Fixed. Every pair passes.",
  );
  expect(summary.getByRole("status")).toHaveFocus();
  expect(summary.getByText("#ffd400")).toBeInTheDocument();
  expect(hexField()).not.toHaveValue("#ffd400");
  expect(
    summary.getByText((hexField() as HTMLInputElement).value),
  ).toBeInTheDocument();
});

test("says so when the device overrides motion", () => {
  const original = window.matchMedia;
  vi.stubGlobal("matchMedia", (query: string) => ({
    ...original(query),
    matches: query.includes("reduced-motion"),
  }));
  setup();
  expect(
    screen.getByRole("slider", { name: "Motion speed" }),
  ).toHaveAccessibleDescription(/reduced motion/);
  vi.stubGlobal("matchMedia", original);
});
