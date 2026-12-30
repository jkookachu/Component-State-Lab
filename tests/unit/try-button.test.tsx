import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LabProvider } from "@/components/lab/lab-provider";
import { TryButton } from "@/components/lab/try-button";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const button = (name: string) => screen.getByRole("button", { name });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

test("saves once and reports the clicks it ignored", () => {
  render(<TryButton />, { wrapper: LabProvider });
  fireEvent.click(button("Save changes"));
  expect(button("Save draft")).toBeDisabled();

  fireEvent.click(button("Save changes"));
  fireEvent.click(button("Save changes"));
  wait(2000);

  expect(
    screen.getByText("Changes saved. 2 extra clicks ignored."),
  ).toBeInTheDocument();
  expect(button("Save draft")).toBeEnabled();
});

test("cancel stops a save in progress", () => {
  render(<TryButton />, { wrapper: LabProvider });
  fireEvent.click(button("Save draft"));
  fireEvent.click(button("Cancel"));
  wait(5000);

  expect(screen.getByText("Save canceled.")).toBeInTheDocument();
  expect(button("Save draft")).toBeEnabled();
});
