import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FormEvent } from "react";
import { describe, expect, test, vi } from "vitest";
import { Button } from "@/components/specimens/button/button";

describe("Button", () => {
  test("runs its action by mouse, Enter, and Space", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);

    await user.click(screen.getByRole("button", { name: "Save" }));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  test("does not submit a form unless asked to", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  test("does nothing when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );

    await user.click(screen.getByRole("button"));

    expect(screen.getByRole("button")).toBeDisabled();
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Button while loading", () => {
  test("ignores clicks, Enter, and Space", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );

    await user.click(screen.getByRole("button"));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");

    expect(onClick).not.toHaveBeenCalled();
  });

  test("does not submit its form again", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    const form = (loading: boolean) => (
      <form onSubmit={onSubmit}>
        <Button type="submit" loading={loading}>
          Save
        </Button>
      </form>
    );
    const { rerender } = render(form(false));
    await user.click(screen.getByRole("button"));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    rerender(form(true));
    await user.click(screen.getByRole("button"));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("keeps focus and its accessible name", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Button>Save</Button>);
    await user.tab();

    rerender(<Button loading>Save</Button>);

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
  });

  test("announces its status through a live region that already exists", () => {
    const { rerender } = render(<Button loadingText="Saving">Save</Button>);
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();

    rerender(
      <Button loading loadingText="Saving">
        Save
      </Button>,
    );
    expect(screen.getByRole("status")).toBe(status);
    expect(status).toHaveTextContent("Saving");
    expect(screen.getByRole("button")).not.toContainElement(status);
  });
});
