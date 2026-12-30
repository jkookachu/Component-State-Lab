import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { TextField } from "@/components/specimens/text-field/text-field";

const field = () => screen.getByRole("textbox", { name: "Username" });

describe("TextField", () => {
  test("a click on the label focuses the field", async () => {
    render(<TextField label="Username" />);
    await userEvent.click(screen.getByText("Username"));
    expect(field()).toHaveFocus();
  });

  test("help and error text both describe the field", () => {
    render(<TextField label="Username" helpText="Help." errorText="Wrong." />);
    expect(field()).toHaveAccessibleDescription("Help. Wrong.");
    expect(field()).toBeInvalid();
  });

  test("keeps a description passed from outside", () => {
    render(
      <>
        <p id="extra">Extra.</p>
        <TextField label="Username" helpText="Help." aria-describedby="extra" />
      </>,
    );
    expect(field()).toHaveAccessibleDescription("Extra. Help.");
  });

  test("points at nothing when there is nothing to say", () => {
    render(<TextField label="Username" />);
    expect(field()).not.toHaveAttribute("aria-describedby");
    expect(field()).toBeValid();
  });

  test("announces messages through a live region that already exists", () => {
    const { rerender } = render(<TextField label="Username" />);
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();

    rerender(<TextField label="Username" errorText="Wrong." />);
    expect(screen.getByRole("status")).toBe(status);
    expect(status).toHaveTextContent("Wrong.");
  });

  test("stays editable and is not invalid while loading", async () => {
    const onChange = vi.fn();
    render(
      <TextField
        label="Username"
        loading
        errorText="Old."
        onChange={onChange}
      />,
    );
    await userEvent.type(field(), "a");
    expect(onChange).toHaveBeenCalled();
    expect(field()).toBeValid();
    expect(screen.getByRole("status")).toHaveTextContent("Checking");
  });

  test("each copy on a page gets its own ids", () => {
    render(
      <>
        <TextField label="One" helpText="First." />
        <TextField label="Two" helpText="Second." />
      </>,
    );
    expect(
      screen.getByRole("textbox", { name: "Two" }),
    ).toHaveAccessibleDescription("Second.");
  });
});
