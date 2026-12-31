import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { componentStates } from "@/content/states";
import { showTilesAtFullSize } from "./full-size";

const variants = ["Save changes", "Save draft", "Cancel"] as const;

const live = (page: Page, name: string) =>
  page
    .getByRole("region", { name: "Try it" })
    .getByRole("button", { name, exact: true });

const specimen = (page: Page, state: string, name: string, theme = "light") =>
  page
    .locator(`[data-state="${state}"] [data-theme="${theme}"] button`)
    .filter({ hasText: name });

function look(button: Locator) {
  return button.evaluate((element) => {
    const style = getComputedStyle(element);
    const label = element.querySelector("span");
    return {
      background: style.backgroundColor,
      border: style.border,
      color: style.color,
      cursor: style.cursor,
      outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor} ${style.outlineOffset}`,
      radius: style.borderRadius,
      labelOpacity: label ? getComputedStyle(label).opacity : null,
      width: element.getBoundingClientRect().width,
      height: element.getBoundingClientRect().height,
    };
  });
}

test.beforeEach(async ({ page }) => {
  // Turns transitions off, so styles can be read right away.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("radio", { name: "Button" }).check();
  await showTilesAtFullSize(page);
});

test.describe("grid specimens match the live component", () => {
  for (const [theme, name] of ["light", "dark"].flatMap((theme) =>
    variants.map((name) => [theme, name] as const),
  )) {
    test(`${name}, ${theme}`, async ({ page }) => {
      await page
        .getByRole("radio", { name: theme === "light" ? "Light" : "Dark" })
        .check();
      const button = live(page, name);
      const rest = await look(button);
      expect(rest).toEqual(await look(specimen(page, "default", name, theme)));

      await button.hover();
      const hover = await look(button);
      expect(hover).toEqual(await look(specimen(page, "hover", name, theme)));
      expect(hover).not.toEqual(rest);

      await page.mouse.down();
      const pressed = await look(button);
      expect(pressed).toEqual(
        await look(specimen(page, "pressed", name, theme)),
      );
      expect(pressed).not.toEqual(hover);

      // Let go away from the button, so it does not run its action.
      await page.mouse.move(0, 0);
      await page.mouse.up();
      await page.keyboard.press("Shift");
      await button.focus();
      const focus = await look(button);
      expect(focus).toEqual(
        await look(specimen(page, "focus-visible", name, theme)),
      );
      expect(focus).not.toEqual(rest);
    });
  }

  test("loading and disabled", async ({ page }) => {
    const save = live(page, "Save changes");
    await save.click();
    await page.mouse.move(0, 0);
    expect(await look(save)).toEqual(
      await look(specimen(page, "loading", "Save changes")),
    );
    expect(await look(live(page, "Save draft"))).toEqual(
      await look(specimen(page, "disabled", "Save draft")),
    );
  });
});

test("loading keeps the width and shows no hover", async ({ page }) => {
  const save = live(page, "Save changes");
  const before = await look(save);
  await save.click();
  const during = await look(save);
  expect(during.width).toBe(before.width);
  expect(during.background).toBe(before.background);
});

test("long labels wrap and are not clipped", async ({ page }) => {
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const long = page
      .locator('[data-state="long-content"] [inert] button')
      .first();
    const box = await long.evaluate((element) => ({
      lines:
        (element.querySelector("span")?.getBoundingClientRect().height ?? 0) /
        parseFloat(getComputedStyle(element).lineHeight),
      clipped: element.scrollWidth > element.clientWidth,
    }));
    expect(Math.round(box.lines)).toBeGreaterThan(1);
    expect(box.clipped).toBe(false);
  }
});

test("the keyboard reaches each tile, but none of the specimens", async ({
  page,
}) => {
  await live(page, "Cancel").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Edit" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "Live" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "Both" })).toBeFocused();
  for (const { id } of componentStates.button.shown) {
    await page.keyboard.press("Tab");
    await expect(page.locator(`[data-state="${id}"] h3 button`)).toBeFocused();
  }
  await page.keyboard.press("Tab");
  await expect(page.getByText("States we left out")).toBeFocused();
});

test("nothing scrolls sideways at any width", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
  }
});

test("has no axe violations, including inside the inert grid", async ({
  page,
}) => {
  await page.getByText("States we left out").click();
  // axe skips inert content, so scan the specimens with it switched off.
  const count = await page.evaluate(() => {
    const inert = document.querySelectorAll("[inert]");
    inert.forEach((element) => element.removeAttribute("inert"));
    return inert.length;
  });
  expect(count).toBe(14);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

test("logs nothing to the console", async ({ page }) => {
  const messages: string[] = [];
  page.on("console", (message) => messages.push(message.text()));
  page.on("pageerror", (error) => messages.push(error.message));
  await page.reload({ waitUntil: "networkidle" });
  expect(messages).toEqual([]);
});
