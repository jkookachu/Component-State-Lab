import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  FileUpload,
  formatSize,
  type FileUploadProps,
} from "@/components/specimens/file-upload/file-upload";

const onSelect = vi.fn();
const onRemove = vi.fn();
const file = { name: "team-lunch.pdf", size: 1_240_000 };
const pdf = new File(["x"], "team-lunch.pdf");

beforeEach(() => vi.clearAllMocks());

const element = (props: Partial<FileUploadProps> = {}) => (
  <FileUpload
    label="Receipt"
    file={null}
    onSelect={onSelect}
    onRemove={onRemove}
    {...props}
  />
);
const input = () => screen.getByLabelText(/^Receipt/);

/** jsdom has no DataTransfer, so this builds the parts that are used. */
function drag(
  type: "dragEnter" | "dragOver" | "dragLeave" | "drop",
  target: Element,
  { types = ["Files"], files = [pdf] } = {},
) {
  const dataTransfer = { types, files, dropEffect: "none" };
  const event = createEvent[type](target, { dataTransfer });
  fireEvent(target, event);
  return { prevented: event.defaultPrevented, dataTransfer };
}

describe("choosing", () => {
  test("the name of the input includes the words people see", () => {
    render(element({ helpText: "PDF only." }));
    expect(input()).toHaveAccessibleName(
      "Receipt Choose a file or drop it here",
    );
    expect(input()).toHaveAccessibleDescription("PDF only.");
  });

  test("passes the file on, and allows the same file twice", async () => {
    render(element());
    await userEvent.upload(input(), pdf);
    expect(onSelect).toHaveBeenLastCalledWith([pdf]);
    await userEvent.upload(input(), pdf);
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  test("closing the picker without a file does nothing", () => {
    render(element());
    fireEvent.change(input(), { target: { files: [] } });
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("dragging", () => {
  test("lights up, then passes on what was dropped", () => {
    render(element());
    const over = drag("dragOver", input());
    expect(over.prevented).toBe(true);
    expect(over.dataTransfer.dropEffect).toBe("copy");
    expect(input()).toHaveAttribute("data-dragging");

    const drop = drag("drop", input(), { files: [pdf, pdf] });
    expect(drop.prevented).toBe(true);
    expect(onSelect).toHaveBeenCalledWith([pdf, pdf]);
    expect(input()).not.toHaveAttribute("data-dragging");
  });

  test("goes back to normal when the file leaves", () => {
    render(element());
    drag("dragEnter", input());
    drag("dragLeave", input());
    expect(input()).not.toHaveAttribute("data-dragging");
  });

  test("ignores dragged text", () => {
    render(element());
    const over = drag("dragOver", input(), { types: ["text/plain"] });
    expect(over.prevented).toBe(false);
    expect(input()).not.toHaveAttribute("data-dragging");
  });

  test.each([
    ["disabled", { disabled: true }],
    ["holding a file", { file }],
  ])("while %s, refuses the drop but never leaves the page", (_, props) => {
    render(element(props));
    const target = screen.getByText("Receipt");
    const over = drag("dragOver", target);
    expect(over.prevented).toBe(true);
    expect(over.dataTransfer.dropEffect).toBe("none");
    expect(drag("drop", target).prevented).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("with a file", () => {
  test("shows name and size, and can be removed", async () => {
    render(element({ file }));
    const group = screen.getByRole("group", { name: "Receipt" });
    expect(group).toHaveTextContent("1.3 MB");
    await userEvent.click(
      screen.getByRole("button", { name: "Remove team-lunch.pdf" }),
    );
    expect(onRemove).toHaveBeenCalledOnce();
  });

  test("while uploading, reports progress and can be canceled", async () => {
    render(element({ file, progress: 45.6 }));
    const bar = screen.getByRole("progressbar", {
      name: "Uploading team-lunch.pdf",
    });
    expect(bar).toHaveAttribute("aria-valuenow", "45");
    expect(screen.getByText("45% of 1.3 MB")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Cancel upload of team-lunch.pdf" }),
    );
    expect(onRemove).toHaveBeenCalledOnce();
  });

  test("announces the start once, not every percent", () => {
    const { rerender } = render(element());
    const status = screen.getAllByRole("status")[1];
    expect(status).toBeEmptyDOMElement();
    rerender(element({ file, progress: 1 }));
    expect(status).toHaveTextContent("Uploading team-lunch.pdf");
    rerender(element({ file, progress: 80 }));
    expect(status?.textContent).toBe("Uploading team-lunch.pdf");
  });

  test("a disabled field cannot lose its file", () => {
    render(element({ file, disabled: true }));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test.each([
    ["Final signed copy of the receipt.pdf", "ceipt.pdf".slice(-8)],
    ["archive.averyveryverylongextension", "ongextension"],
    ["no extension at all", " all"],
    [".env", ".env"],
    ["a.b", "a.b"],
  ])("splits %j so the end stays whole", (name, end) => {
    render(element({ file: { name, size: 1 } }));
    const parts = screen.getByTitle(name).children;
    expect(parts[1]?.textContent).toBe(end);
    expect(screen.getByTitle(name).textContent).toBe(name);
  });
});

test("an error describes the input and marks it invalid", () => {
  render(element({ errorText: "Wrong type." }));
  expect(input()).toBeInvalid();
  expect(input()).toHaveAccessibleDescription("Wrong type.");
});

test.each([
  [1, "1 KB"],
  [999_000, "999 KB"],
  [1_000_000, "1 MB"],
  [5_000_000, "5 MB"],
  // Just over a 5 MB limit must not read as 5 MB.
  [5_000_001, "5.1 MB"],
])("formats %i bytes as %s", (bytes, text) => {
  expect(formatSize(bytes)).toBe(text);
});
