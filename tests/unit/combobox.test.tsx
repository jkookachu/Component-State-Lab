import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, test, vi } from "vitest";
import {
  Combobox,
  type ComboboxOption,
  type ComboboxProps,
} from "@/components/specimens/combobox/combobox";

const fruit = ["Apple", "Banana", "Cherry"].map((label) => ({
  id: label.toLowerCase(),
  label,
}));

const onChange = vi.fn();

function Example({
  start = null,
  ...props
}: Partial<ComboboxProps> & { start?: ComboboxOption | null }) {
  const [value, setValue] = useState(start);
  const [text, setText] = useState("");
  return (
    <>
      <Combobox
        label="Fruit"
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
        options={fruit.filter(({ label }) =>
          label.toLowerCase().includes(text.toLowerCase()),
        )}
        onSearch={setText}
        {...props}
      />
      <button type="button">Next</button>
    </>
  );
}

const field = () => screen.getByRole("combobox", { name: "Fruit" });
const list = () => screen.queryByRole("listbox", { name: "Fruit" });
const option = (name: string) => screen.getByRole("option", { name });
const active = () => {
  const id = field().getAttribute("aria-activedescendant");
  return id ? document.getElementById(id)?.textContent : null;
};
/** The second live region. The first one holds errors. */
const announcement = () => screen.getAllByRole("status")[1];

function setup(props: Parameters<typeof Example>[0] = {}) {
  onChange.mockClear();
  render(<Example {...props} />);
  return userEvent.setup();
}

describe("opening", () => {
  test("focus alone does not open the list", async () => {
    const user = setup();
    await user.tab();
    expect(field()).toHaveFocus();
    expect(field()).toHaveAttribute("aria-expanded", "false");
    expect(field()).not.toHaveAttribute("aria-controls");
  });

  test("a click opens it and points at the list", async () => {
    const user = setup();
    await user.click(field());
    expect(field()).toHaveAttribute("aria-expanded", "true");
    expect(field()).toHaveAttribute("aria-controls", list()?.id);
    expect(active()).toBeNull();
  });

  test("Down opens on the first option, Up on the last", async () => {
    const user = setup();
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Apple");
    await user.keyboard("{Escape}{ArrowUp}");
    expect(active()).toBe("Cherry");
  });

  test("Down opens on the current choice", async () => {
    const user = setup({ start: fruit[1] });
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Banana");
    expect(option("Banana")).toHaveAttribute("aria-selected", "true");
    expect(option("Apple")).toHaveAttribute("aria-selected", "false");
  });

  test("Alt and Down opens without moving to an option", async () => {
    const user = setup();
    await user.tab();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(list()).toBeInTheDocument();
    expect(active()).toBeNull();
  });

  test("a disabled field does not open", async () => {
    const user = setup({ disabled: true });
    await user.click(field());
    expect(list()).not.toBeInTheDocument();
  });
});

describe("with the list open", () => {
  test("arrows move, wrap at both ends, and leave focus in the input", async () => {
    const user = setup();
    await user.click(field());
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(active()).toBe("Cherry");
    await user.keyboard("{ArrowDown}");
    expect(active()).toBe("Apple");
    await user.keyboard("{ArrowUp}");
    expect(active()).toBe("Cherry");
    await user.keyboard("{ArrowUp}");
    expect(active()).toBe("Banana");
    expect(field()).toHaveFocus();
  });

  test("Enter selects the active option and closes", async () => {
    const user = setup();
    await user.click(field());
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(fruit[1]);
    expect(field()).toHaveValue("Banana");
    expect(list()).not.toBeInTheDocument();
    expect(field()).toHaveFocus();
  });

  test("Enter with no active option selects nothing", async () => {
    const user = setup();
    await user.click(field());
    await user.keyboard("a{Enter}");
    expect(onChange).not.toHaveBeenCalled();
    expect(field()).toHaveValue("a");
  });

  test("Enter does nothing while an input method is composing", async () => {
    const user = setup();
    await user.click(field());
    await user.keyboard("{ArrowDown}");
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true });
    expect(onChange).not.toHaveBeenCalled();
  });

  test("Escape closes first and keeps the text, then clears", async () => {
    const user = setup({ start: fruit[0] });
    await user.click(field());
    await user.keyboard("{Escape}");
    expect(list()).not.toBeInTheDocument();
    expect(field()).toHaveValue("Apple");
    await user.keyboard("{Escape}");
    expect(field()).toHaveValue("");
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  test.each(["ArrowLeft", "ArrowRight", "Home", "End"])(
    "%s goes back to editing the text",
    async (key) => {
      const user = setup();
      await user.click(field());
      await user.keyboard(`{ArrowDown}{${key}}`);
      expect(active()).toBeNull();
      expect(list()).toBeInTheDocument();
    },
  );

  test("a click selects without taking focus from the input", async () => {
    const user = setup();
    await user.click(field());
    await user.click(option("Cherry"));
    expect(field()).toHaveValue("Cherry");
    expect(field()).toHaveFocus();
  });
});

describe("typing", () => {
  test("filters, clears the active option, and announces the count", async () => {
    const user = setup();
    await user.click(field());
    expect(announcement()).toHaveTextContent("3 results");
    await user.keyboard("{ArrowDown}an");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(active()).toBeNull();
    expect(announcement()).toHaveTextContent("1 result");
  });

  test("says so when nothing matches, and has no empty list", async () => {
    const user = setup({ emptyText: "No fruit matches." });
    await user.click(field());
    await user.keyboard("zz{ArrowDown}{Enter}");
    expect(announcement()).toHaveTextContent("No fruit matches.");
    expect(list()).not.toBeInTheDocument();
    expect(field()).toHaveAttribute("aria-expanded", "false");
    expect(onChange).not.toHaveBeenCalled();
  });

  test("leaving puts back the last choice", async () => {
    const user = setup({ start: fruit[0] });
    await user.click(field());
    await user.clear(field());
    await user.keyboard("{ArrowDown}{Enter}");
    await user.keyboard("zz");
    await user.tab();
    expect(field()).toHaveValue("Apple");
    expect(list()).not.toBeInTheDocument();
  });

  test("clearing the text clears the choice", async () => {
    const user = setup({ start: fruit[0] });
    await user.clear(field());
    expect(onChange).toHaveBeenLastCalledWith(null);
    await user.tab();
    expect(field()).toHaveValue("");
  });
});

describe("errors", () => {
  test("a wrong answer marks the field invalid and still opens", async () => {
    const user = setup({ errorText: "Choose a fruit." });
    expect(field()).toBeInvalid();
    expect(field()).toHaveAccessibleDescription("Choose a fruit.");
    await user.click(field());
    expect(list()).toBeInTheDocument();
  });

  test("a failed load is not the visitor's mistake, and retry keeps focus", async () => {
    const onRetry = vi.fn();
    const user = setup({ errorText: "Could not load.", onRetry });
    expect(field()).toBeValid();
    expect(field()).toHaveAccessibleDescription("Could not load.");

    await user.tab();
    await user.keyboard("ap");
    await user.tab();
    expect(screen.getByRole("button", { name: "Try again" })).toHaveFocus();
    expect(field()).toHaveValue("ap");
    await user.keyboard("{Enter}");
    expect(onRetry).toHaveBeenCalledOnce();
    expect(field()).toHaveFocus();
  });
});
