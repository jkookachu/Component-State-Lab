import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { showTilesAtFullSize } from "./full-size";

const tryIt = (page: Page) => page.getByRole("region", { name: "Try it" });
const live = (page: Page) => tryIt(page).getByRole("combobox");
const options = (page: Page) => tryIt(page).getByRole("option");

const specimen = (page: Page, state: string, theme = "light") =>
  page.locator(`[data-state="${state}"] [data-theme="${theme}"] input`);

/** The input, its icon, its popup, and the messages, as they look now. */
const look = (field: Locator) =>
  field.evaluate((input) => {
    const read = (element: Element | null | undefined) => {
      if (!element) return null;
      const style = getComputedStyle(element);
      return [
        style.color,
        style.backgroundColor,
        style.borderTopColor,
        style.borderTopWidth,
        style.borderRadius,
        style.outline,
        style.fontWeight,
        style.padding,
      ].join(" | ");
    };
    const control = input.parentElement;
    const popup = control?.querySelector("input ~ div");
    return {
      input: read(input),
      height: input.getBoundingClientRect().height,
      icon: getComputedStyle(control?.querySelector("svg") ?? input).transform,
      popup: read(popup),
      active: read(
        popup?.querySelector("[data-active], li:nth-child(2):not(:hover)"),
      ),
      chosen: read(popup?.querySelector('[aria-selected="true"]')),
      text: read(popup?.querySelector("p")),
      error: read(control?.nextElementSibling?.querySelector("p span")),
    };
  });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await showTilesAtFullSize(page);
});

test("the page opens on Combobox", async ({ page }) => {
  await expect(page.getByRole("radio", { name: "Combobox" })).toBeChecked();
  await expect(
    page.getByRole("heading", { name: "Combobox states" }),
  ).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  test(`grid specimens match the live component, ${theme}`, async ({
    page,
  }) => {
    await page
      .getByRole("radio", { name: theme === "light" ? "Light" : "Dark" })
      .check();
    const field = live(page);
    const matches = async (state: string) =>
      expect(await look(field), state).toEqual(
        await look(specimen(page, state, theme)),
      );

    await page.mouse.move(0, 0);
    await matches("default");
    await field.hover();
    await matches("hover");
    await page.mouse.move(0, 0);
    await field.focus();
    await matches("focus-visible");

    await field.press("ArrowDown");
    await matches("loading");
    await expect(options(page)).toHaveCount(24);

    await field.fill("lisbon");
    await expect(options(page)).toHaveCount(1);
    await field.press("ArrowDown");
    await field.press("Enter");
    await expect(field).toHaveValue("Lisbon, Portugal");
    await field.blur();
    await matches("filled");

    // Lisbon is third, and the active row is second, as in the grid.
    await field.fill("li");
    await expect(options(page)).toHaveCount(4);
    await field.press("ArrowDown");
    await field.press("ArrowDown");
    await matches("open");

    await field.fill("Atlantis");
    await expect(options(page)).toHaveCount(0);
    await matches("empty");

    await field.blur();
    await page.getByRole("radio", { name: "Fails" }).check();
    await field.fill("li");
    await expect(field).toHaveAccessibleDescription(/Could not load/);
    // The live field has focus here, so only compare the message.
    expect((await look(field)).error).toBe(
      (await look(specimen(page, "error", theme))).error,
    );
  });
}

test("the open list covers the page instead of moving it", async ({ page }) => {
  const top = () =>
    page
      .getByRole("heading", { name: "Combobox states" })
      .evaluate((heading) => heading.getBoundingClientRect().top);
  const before = await top();
  await live(page).click();
  await expect(options(page)).toHaveCount(24);
  expect(await top()).toBe(before);

  // The last visible row is on top of whatever is under the list.
  const covered = await options(page)
    .nth(4)
    .evaluate((option) => {
      const box = option.getBoundingClientRect();
      const hit = document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      return option.contains(hit);
    });
  expect(covered).toBe(true);

  await live(page).press("Escape");
  await page.getByRole("radio", { name: "Fails" }).check();
  await live(page).click();
  await expect(
    tryIt(page).getByRole("button", { name: "Try again" }),
  ).toBeVisible();
  expect(await top()).toBe(before);
});

test("the list scrolls to keep the active option in view", async ({ page }) => {
  await live(page).click();
  await expect(options(page)).toHaveCount(24);
  await live(page).press("ArrowUp");
  await expect(options(page).last()).toBeInViewport({ ratio: 1 });
  await expect(options(page).last()).toHaveAttribute("data-active", "true");
});

test("a mouse can choose an option and scroll the list", async ({ page }) => {
  await live(page).click();
  await expect(options(page)).toHaveCount(24);
  await options(page).first().hover();
  await page.mouse.wheel(0, 400);
  await options(page).last().click();
  await expect(live(page)).toHaveValue("Seoul, South Korea");
  await expect(live(page)).toBeFocused();
});

test("typing quickly shows only the answer to the last search", async ({
  page,
}) => {
  await live(page).click();
  await live(page).pressSequentially("lisb", { delay: 40 });
  await expect(options(page)).toHaveText(["Lisbon, Portugal"]);
  // Outlasts the slowest earlier search.
  await page.waitForTimeout(800);
  await expect(options(page)).toHaveText(["Lisbon, Portugal"]);
});

test("a preset restyles every specimen, list included", async ({ page }) => {
  await page.getByRole("button", { name: "Civic" }).click();
  const looks = await page
    .locator("[data-state] input, [data-state] input ~ div")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        return `${style.borderRadius} ${style.borderTopWidth} ${style.fontFamily.includes("Public")}`;
      }),
    );
  // Ten inputs and four open lists, in two themes.
  expect(looks).toHaveLength(28);
  expect(new Set(looks)).toEqual(new Set(["0px 3px true"]));
});

test("a pale accent is flagged where the accent is used, and can be fixed", async ({
  page,
}) => {
  await page.getByRole("textbox", { name: "Hex value" }).fill("#ffd400");
  const flagged = await page
    .locator("[data-state] p[data-problem]")
    .evaluateAll((badges) =>
      badges.map((badge) =>
        badge.closest("[data-state]")?.getAttribute("data-state"),
      ),
    );
  expect(flagged).toEqual([
    "focus-visible",
    "open",
    "loading",
    "empty",
    "long-content",
  ]);
  await page.getByRole("button", { name: "Fix it" }).click();
  await expect(page.getByText(/^Low contrast/)).toHaveCount(0);
});

test("long options wrap and nothing scrolls sideways", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const result = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - window.innerWidth,
      lists: [...document.querySelectorAll("[data-state] ul")].some(
        (list) => list.scrollWidth > list.clientWidth,
      ),
    }));
    expect(result.page, `${width}px`).toBeLessThanOrEqual(0);
    expect(result.lists, `${width}px`).toBe(false);
  }
});

test("options are 44px tall and tappable on touch screens", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 700 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/");
  await live(page).tap();
  await expect(options(page)).toHaveCount(24);
  const box = await options(page).nth(1).boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await options(page).nth(1).tap();
  await expect(live(page)).toHaveValue("Amsterdam, Netherlands");
  await context.close();
});

for (const preset of ["Studio", "Civic", "Soft", "Dense"]) {
  test(`no axe violations with the list open, ${preset}`, async ({ page }) => {
    await page.getByRole("button", { name: preset }).click();
    await live(page).click();
    await expect(options(page)).toHaveCount(24);
    await live(page).press("ArrowDown");
    await page.evaluate(() =>
      document
        .querySelectorAll("[inert]")
        .forEach((element) => element.removeAttribute("inert")),
    );
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}
