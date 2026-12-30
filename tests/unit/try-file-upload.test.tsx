import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { LabProvider } from "@/components/lab/lab-provider";
import {
  findFileProblem,
  TryFileUpload,
} from "@/components/lab/try-file-upload";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function fakeFile(name: string, size = 1_000_000) {
  const file = new File(["x"], name);
  Object.defineProperty(file, "size", { value: size });
  return file;
}

const input = () => screen.getByLabelText(/^Receipt/);
const choose = (...files: File[]) =>
  fireEvent.change(input(), { target: { files } });
const button = (name: RegExp | string) => screen.getByRole("button", { name });
/** One timer per step, so let React schedule the next one each time. */
function wait(ms: number) {
  for (let time = 0; time < ms; time += 100) {
    act(() => vi.advanceTimersByTime(100));
  }
}
const setup = () => render(<TryFileUpload />, { wrapper: LabProvider });

test("says that the file is never sent", () => {
  setup();
  expect(screen.getByText(/never leaves this browser/)).toBeInTheDocument();
});

test("uploads, keeps focus on one button, and says when it is done", () => {
  setup();
  input().focus();
  choose(fakeFile("lunch.pdf"));
  const cancel = button("Cancel upload of lunch.pdf");
  expect(cancel).toHaveFocus();
  wait(1000);
  expect(screen.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "40",
  );
  wait(1500);
  expect(screen.getByText("Receipt uploaded.")).toBeInTheDocument();
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  expect(button("Remove lunch.pdf")).toBe(cancel);
  expect(cancel).toHaveFocus();
});

test("cancel stops the upload for good and gives focus back", () => {
  setup();
  choose(fakeFile("lunch.pdf"));
  wait(500);
  fireEvent.click(button(/^Cancel/));
  expect(input()).toHaveFocus();
  wait(5000);
  expect(screen.queryByText("Receipt uploaded.")).not.toBeInTheDocument();
  expect(input()).toBeInTheDocument();
});

test("a failed upload keeps the file, and Try again finishes it", () => {
  setup();
  fireEvent.click(screen.getByRole("radio", { name: "Fails" }));
  choose(fakeFile("lunch.pdf"));
  wait(3000);
  expect(screen.getByText("The upload stopped partway.")).toBeInTheDocument();
  expect(button("Remove lunch.pdf")).toBeInTheDocument();

  fireEvent.click(button("Try again"));
  expect(button(/^Cancel/)).toHaveFocus();
  expect(screen.queryByText(/stopped partway/)).not.toBeInTheDocument();
  wait(3000);
  expect(screen.getByText("Receipt uploaded.")).toBeInTheDocument();
});

test("a rejected file is not attached, and a good one clears the error", () => {
  setup();
  choose(fakeFile("notes.docx"));
  expect(input()).toBeInvalid();
  expect(input()).toHaveAccessibleDescription(/notes.docx will not work/);

  choose(fakeFile("scan.png", 7_400_000));
  expect(input()).toHaveAccessibleDescription(/scan.png is 7.4 MB/);

  choose(fakeFile("lunch.pdf"));
  expect(screen.getByRole("progressbar")).toBeInTheDocument();
  fireEvent.click(button(/^Cancel/));
  expect(input()).toBeValid();
});

describe("findFileProblem", () => {
  test.each(["a.pdf", "A.PDF", "photo.jpg", "photo.jpeg", "x.y.png"])(
    "accepts %s",
    (name) => expect(findFileProblem([{ name, size: 5_000_000 }])).toBeNull(),
  );
  test.each(["a.gif", "pdf", "a.pdf.exe", "folder"])("rejects %s", (name) =>
    expect(findFileProblem([{ name, size: 10 }])).toMatch(/PDF, JPG, or PNG/),
  );
  test("rejects one byte over the limit, and says why", () => {
    expect(findFileProblem([{ name: "a.pdf", size: 5_000_001 }])).toBe(
      "a.pdf is 5.1 MB. Choose a file up to 5 MB.",
    );
  });
  test("rejects several at once", () => {
    const file = { name: "a.pdf", size: 10 };
    expect(findFileProblem([file, file])).toBe("Choose one file at a time.");
  });
});
