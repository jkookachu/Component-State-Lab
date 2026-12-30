import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { LabProvider } from "@/components/lab/lab-provider";
import { cities, filterCities } from "@/components/lab/search-cities";
import { TryCombobox } from "@/components/lab/try-combobox";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const field = () => screen.getByRole("combobox");
const type = (value: string) =>
  fireEvent.change(field(), { target: { value } });
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const labels = () =>
  screen.queryAllByRole("option").map(({ textContent }) => textContent);
const setup = () => render(<TryCombobox />, { wrapper: LabProvider });
const pick = (name: string) =>
  fireEvent.click(screen.getByRole("radio", { name }));

test("loads on open, then lists every city", async () => {
  setup();
  fireEvent.click(field());
  expect(screen.getAllByText("Loading cities")).not.toHaveLength(0);
  await wait(700);
  expect(labels()).toHaveLength(cities.length);
});

test("a slow answer to an earlier search never replaces a newer one", async () => {
  setup();
  type("l");
  await wait(50);
  type("lisb");
  // The newer, narrower search answers first.
  await wait(250);
  expect(labels()).toEqual(["Lisbon, Portugal"]);
  // Then the older one arrives, and is ignored.
  await wait(1000);
  expect(labels()).toEqual(["Lisbon, Portugal"]);
});

test("an outdated failure is ignored too", async () => {
  setup();
  pick("Fails");
  type("l");
  pick("Works");
  type("lisb");
  await wait(1000);
  expect(labels()).toEqual(["Lisbon, Portugal"]);
  expect(screen.queryByText("Could not load cities.")).not.toBeInTheDocument();
});

test("keeps earlier results up while new ones load", async () => {
  setup();
  type("li");
  await wait(1000);
  const before = labels();
  expect(before.length).toBeGreaterThan(1);
  type("lis");
  expect(labels()).toEqual(before);
  await wait(1000);
  expect(labels()).toEqual(["Lisbon, Portugal"]);
});

test("finds nothing, on request", async () => {
  setup();
  pick("Finds nothing");
  type("lisbon");
  await wait(1000);
  expect(labels()).toEqual([]);
  expect(screen.getAllByText('No cities match "lisbon".')).not.toHaveLength(0);
});

test("fails on request, keeps the text, and recovers with Try again", async () => {
  setup();
  pick("Fails");
  type("lisb");
  await wait(1000);
  expect(screen.getByText("Could not load cities.")).toBeInTheDocument();
  expect(field()).toHaveValue("lisb");

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  await wait(1000);
  expect(labels()).toEqual(["Lisbon, Portugal"]);
  expect(screen.queryByText("Could not load cities.")).not.toBeInTheDocument();
});

describe("filterCities", () => {
  test.each([
    ["sao", "São Paulo, Brazil"],
    ["BOGOTÁ", "Bogotá, Colombia"],
    [" iceland ", "Reykjavík, Iceland"],
  ])("%j finds %s", (text, label) => {
    expect(filterCities(text).map((city) => city.label)).toEqual([label]);
  });

  test("every city has its own id", () => {
    expect(new Set(cities.map(({ id }) => id)).size).toBe(cities.length);
  });
});
