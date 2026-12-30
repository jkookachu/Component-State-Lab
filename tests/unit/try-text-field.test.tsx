import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { LabProvider } from "@/components/lab/lab-provider";
import {
  findUsernameProblem,
  TryTextField,
} from "@/components/lab/try-text-field";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const field = () => screen.getByRole("textbox");
const status = () => screen.getByRole("status");
const type = (value: string) =>
  fireEvent.change(field(), { target: { value } });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const setup = () => render(<TryTextField />, { wrapper: LabProvider });

test("says nothing until the visitor leaves the field", () => {
  setup();
  type("Ab");
  expect(status()).toBeEmptyDOMElement();
  fireEvent.blur(field());
  expect(status()).toHaveTextContent("Use lowercase letters only.");
});

test("leaving an untouched field is not an error", () => {
  setup();
  fireEvent.blur(field());
  expect(status()).toBeEmptyDOMElement();
});

test("after the first error, checks on every change", () => {
  setup();
  type("ab");
  fireEvent.blur(field());
  expect(field()).toBeInvalid();

  type("abc");
  expect(status()).toHaveTextContent("Checking");
  wait(900);
  expect(status()).toHaveTextContent("abc is free.");

  type("");
  expect(status()).toHaveTextContent("Enter a username.");
});

test("a taken name is an error", () => {
  setup();
  type("studio");
  fireEvent.blur(field());
  wait(900);
  expect(status()).toHaveTextContent("studio is taken.");
});

test("ignores the answer for a name that has since changed", () => {
  setup();
  type("ab");
  fireEvent.blur(field());
  type("studio");
  wait(800);
  type("studio-two");
  wait(200);
  expect(status()).toHaveTextContent("Checking");
  wait(700);
  expect(status()).toHaveTextContent("studio-two is free.");
});

describe("findUsernameProblem", () => {
  test.each(["", "a b c", "Abc", "a_bc", "né-e", "ab"])("rejects %j", (value) =>
    expect(findUsernameProblem(value)).not.toBeNull(),
  );
  test.each(["abc", "mika-tan", "a1-b2"])("accepts %j", (value) =>
    expect(findUsernameProblem(value)).toBeNull(),
  );
});
