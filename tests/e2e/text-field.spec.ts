import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { showTilesAtFullSize } from "./full-size";

const live = (page: Page) =>
  page.getByRole("region", { name: "Try it" }).getByRole("textbox");

const specimen = (page: Page, state: string, theme = "light") =>
  page.locator(`[data-state="${state}"] [data-theme="${theme}"] input`);

const look = (field: Locator) =>
  field.evaluate((element) => {
    const { borderTopColor, borderTopWidth, backgroundColor, color, outline } =
      getComputedStyle(element);
    const message = element.nextElementSibling;
    return {
      border: `${borderTopWidth} ${borderTopColor}`,
      backgroundColor,
      color,
      outline,
      height: element.getBoundingClientRect().height,
      message: message?.textContent
        ? getComputedStyle(message).color
        : "no message",
    };
  });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("radio", { name: "Text Field" }).check();
  await showTilesAtFullSize(page);
});

for (const theme of ["light", "dark"] as const) {
  test(`grid specimens match the live field, ${theme}`, async ({ page }) => {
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

    await field.fill("mika-tan");
    await field.blur();
    await matches("loading");
    await expect(field).toHaveAccessibleDescription(/mika-tan is free/);
    await matches("success");

    await field.fill("mika");
    await matches("focus-visible");
    await field.blur();
    await expect(field).toHaveAccessibleDescription(/is taken/);
    await matches("error");
  });
}

test("validation does not move the page", async ({ page }) => {
  const top = () =>
    page
      .getByRole("heading", { name: "Text Field states" })
      .evaluate((heading) => heading.getBoundingClientRect().top);
  const before = await top();
  await live(page).fill("ab");
  await live(page).blur();
  await expect(live(page)).toHaveAttribute("aria-invalid", "true");
  expect(await top()).toBe(before);
});

test("a preset restyles every field", async ({ page }) => {
  await page.getByRole("button", { name: "Civic" }).click();
  const looks = await page.locator("[data-state] input").evaluateAll((fields) =>
    fields.map((field) => {
      const style = getComputedStyle(field);
      return `${style.borderRadius} ${style.borderTopWidth} ${style.fontFamily.includes("Public")}`;
    }),
  );
  expect(looks).toHaveLength(18);
  expect(new Set(looks)).toEqual(new Set(["0px 3px true"]));
});

test("flags only the focus ring for a pale accent, and the fix also holds for Button", async ({
  page,
}) => {
  await page.getByRole("textbox", { name: "Hex value" }).fill("#ffd400");
  await expect(page.getByText(/^Low contrast/)).toHaveCount(1);
  await page.getByRole("button", { name: "Fix it" }).click();
  await expect(page.getByText(/^Low contrast/)).toHaveCount(0);
  await page.getByRole("radio", { name: "Button" }).check();
  await expect(page.getByText(/^Low contrast/)).toHaveCount(0);
  await expect(page.getByText(/Every pair passes/)).toBeVisible();
});

test("fits at 320px, with 44px targets on touch screens", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 700 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("radio", { name: "Text Field" }).check();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const box = await live(page).boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await context.close();
});

for (const preset of ["Studio", "Civic", "Soft", "Dense"]) {
  test(`no axe violations in either theme, ${preset}`, async ({ page }) => {
    await page.getByRole("button", { name: preset }).click();
    await page.evaluate(() =>
      document
        .querySelectorAll("[inert]")
        .forEach((element) => element.removeAttribute("inert")),
    );
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}
