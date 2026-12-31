import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** The page opens on Combobox. */
async function openButton(page: Page) {
  await page.goto("/");
  await page.getByRole("radio", { name: "Button" }).check();
}

const hexField = (page: Page) =>
  page.getByRole("textbox", { name: "Hex value" });

/** What every grid button looks like, in page order. */
const everySpecimen = (page: Page) =>
  page.locator("[data-state] [inert] button").evaluateAll((buttons) =>
    buttons.map((button) => {
      const style = getComputedStyle(button);
      return {
        colors: [
          style.color,
          style.backgroundColor,
          style.borderTopColor,
          getComputedStyle(button.closest("[data-theme]") ?? button)
            .backgroundColor,
        ].join(),
        radius: style.borderRadius,
        border: style.borderTopWidth,
        height: style.minHeight,
        font: style.fontFamily,
        motion: style.transitionDuration,
      };
    }),
  );

type Look = Awaited<ReturnType<typeof everySpecimen>>[number];

const changes: Array<{
  token: string;
  reads: keyof Look;
  change: (page: Page) => Promise<unknown>;
  /** Disabled buttons do not use the accent. */
  skipsDisabled?: boolean;
}> = [
  {
    token: "accent",
    reads: "colors",
    change: (page) => hexField(page).fill("#1b4a9c"),
    skipsDisabled: true,
  },
  {
    token: "neutral tone",
    reads: "colors",
    change: (page) => page.getByRole("radio", { name: "Warm" }).check(),
  },
  {
    token: "radius",
    reads: "radius",
    change: (page) =>
      page.getByRole("slider", { name: "Corner radius" }).fill("20"),
  },
  {
    token: "density",
    reads: "height",
    change: (page) => page.getByRole("radio", { name: "Roomy" }).check(),
  },
  {
    token: "border width",
    reads: "border",
    change: (page) =>
      page.getByRole("slider", { name: "Border width" }).fill("3"),
  },
  {
    token: "font",
    reads: "font",
    change: (page) =>
      page.getByRole("combobox", { name: "Font" }).selectOption("Nunito"),
  },
  {
    token: "motion",
    reads: "motion",
    change: (page) =>
      page.getByRole("slider", { name: "Motion speed" }).fill("300"),
  },
];

for (const { token, reads, change, skipsDisabled } of changes) {
  test(`changing ${token} updates every specimen`, async ({ page }) => {
    await openButton(page);
    const before = await everySpecimen(page);
    expect(before).toHaveLength(42);
    await change(page);
    // Outlasts the longest color transition used here.
    await page.waitForTimeout(400);
    const after = await everySpecimen(page);

    const states = await page
      .locator("[data-state] [inert] button")
      .evaluateAll((buttons) =>
        buttons.map((button) =>
          button.closest("[data-state]")?.getAttribute("data-state"),
        ),
      );
    after.forEach((look, index) => {
      if (skipsDisabled && states[index] === "disabled") return;
      expect(look[reads], `${states[index]} #${index}`).not.toBe(
        before[index]?.[reads],
      );
    });
  });
}

test.describe("contrast badges agree with axe", () => {
  for (const accent of [
    "#0d6670",
    "#ffd400",
    "#e4572e",
    "#3b82f6",
    "#101010",
    "#808080",
  ]) {
    test(accent, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openButton(page);
      await hexField(page).fill(accent);

      const cell = (element: Element) =>
        [
          element.closest("[data-state]")?.getAttribute("data-state"),
          element.closest("[data-theme]")?.getAttribute("data-theme"),
        ].join(" ");
      const flagged = await page.evaluate((source) => {
        const cellOf = new Function(`return (${source})`)() as typeof cell;
        return [...document.querySelectorAll("[data-state] p[data-problem]")]
          .map(cellOf)
          .sort();
      }, cell.toString());

      await page.evaluate(() =>
        document
          .querySelectorAll("[inert]")
          .forEach((element) => element.removeAttribute("inert")),
      );
      const { violations } = await new AxeBuilder({ page })
        .include("[data-state] [data-theme]")
        .withRules(["color-contrast"])
        .analyze();
      const found = await page.evaluate(
        ({ source, selectors }) => {
          const cellOf = new Function(`return (${source})`)() as typeof cell;
          const cells = selectors.map((selector) => {
            const element = document.querySelector(selector);
            return element ? cellOf(element) : selector;
          });
          return [...new Set(cells)].sort();
        },
        {
          source: cell.toString(),
          selectors: violations.flatMap(({ nodes }) =>
            nodes.map(({ target }) => String(target[0])),
          ),
        },
      );

      // axe reads text only, so it cannot judge the spinner in Loading.
      const textCells = flagged.filter((name) => !name.startsWith("loading"));
      expect(found.filter((name) => !name.startsWith("loading"))).toEqual(
        textCells,
      );
    });
  }
});

test("disabled is marked exempt, never as a pass", async ({ page }) => {
  await openButton(page);
  const disabled = page.locator('[data-state="disabled"]');
  await expect(disabled.getByText("Exempt")).toHaveCount(2);
  await expect(disabled.getByText(/pass/i)).toHaveCount(0);
});

test("the lab keeps its own look whatever the tokens are", async ({ page }) => {
  await openButton(page);
  const panel = page.getByRole("complementary", { name: "Controls" });
  const look = () =>
    panel.evaluate((element) => {
      const { color, fontFamily, fontSize } = getComputedStyle(element);
      return { color, fontFamily, fontSize };
    });
  const before = await look();
  await page.getByRole("button", { name: "Soft" }).click();
  await hexField(page).fill("#ffffff");
  expect(await look()).toEqual(before);
});

test("badges and failures do not move the grid", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openButton(page);
  const tops = () =>
    page
      .locator("[data-state]")
      .evaluateAll((rows) =>
        rows.map((row) => row.getBoundingClientRect().top),
      );
  const before = await tops();
  await hexField(page).fill("#ffd400");
  await expect(page.getByText(/Low contrast/).first()).toBeVisible();
  expect(await tops()).toEqual(before);
});

test.describe("theme view", () => {
  const band = (page: Page, theme: string) =>
    page.locator(`[data-state="default"] [data-theme="${theme}"]`);

  test("shows both on wide screens and one on narrow ones", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openButton(page);
    await expect(band(page, "light")).toBeVisible();
    await expect(band(page, "dark")).toBeVisible();
    await expect(page.getByRole("radio", { name: "Both" })).toBeChecked();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(band(page, "dark")).toBeHidden();
    await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();
  });

  test("one theme alone fills the space next to the notes", async ({
    page,
  }) => {
    for (const width of [1440, 1100, 700]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const row = page.locator('[data-state="default"]');
      for (const theme of ["light", "dark"]) {
        await page
          .getByRole("radio", { name: theme === "light" ? "Light" : "Dark" })
          .check();
        const gaps = await row.evaluate((element, name) => {
          const box = element.getBoundingClientRect();
          const text = element.children[0]!.getBoundingClientRect();
          const surface = element
            .querySelector(`[data-theme="${name}"]`)!
            .getBoundingClientRect();
          const beside = surface.top < text.bottom - 1;
          return {
            left: Math.round(surface.left - (beside ? text.right : box.left)),
            right: Math.round(box.right - surface.right),
          };
        }, theme);
        expect(gaps, `${theme} at ${width}px`).toEqual({ left: 0, right: 0 });
      }
    }
  });

  test("dark alone also switches the live component", async ({ page }) => {
    await openButton(page);
    await page.getByRole("radio", { name: "Both" }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(band(page, "light")).toBeHidden();
    await expect(
      page
        .getByRole("region", { name: "Try it" })
        .locator('[data-theme="dark"]'),
    ).toBeVisible();
  });
});

test("the failing state itself has no axe violations in the lab", async ({
  page,
}) => {
  await openButton(page);
  await hexField(page).fill("#ffd400");
  await page.getByText(/Show \d+ more/).click();
  const { violations } = await new AxeBuilder({ page })
    .exclude("[data-theme]")
    .analyze();
  expect(violations).toEqual([]);
  // The badges sit inside the excluded surfaces, so check them alone.
  const badges = await new AxeBuilder({ page })
    .include("[data-state] p[data-problem]")
    .analyze();
  expect(badges.violations).toEqual([]);
});

test("the contrast result and Fix it are on screen before scrolling", async ({
  page,
}) => {
  for (const height of [720, 900]) {
    await page.setViewportSize({ width: 1280, height });
    await page.goto("/");
    await expect(page.getByText("Every pair passes.")).toBeInViewport({
      ratio: 1,
    });
    await hexField(page).fill("#ffd400");
    await expect(page.getByRole("button", { name: "Fix it" })).toBeInViewport({
      ratio: 1,
    });
  }
});

test("every preset keeps the three variants on one line", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openButton(page);
  for (const name of ["Studio", "Civic", "Soft", "Dense"]) {
    await page.getByRole("button", { name }).click();
    await page.evaluate(() => document.fonts.ready);
    const tops = await page
      .locator('[data-state="default"] [data-theme="light"] button')
      .evaluateAll((buttons) =>
        buttons.map((button) => button.getBoundingClientRect().top),
      );
    expect(new Set(tops).size, name).toBe(1);
  }
});
