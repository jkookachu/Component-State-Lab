import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const components = ["Button", "Text Field", "Combobox", "File Upload"];

const tokensButton = (page: Page) =>
  page.getByRole("button", { name: "Tokens" });
const presets = (page: Page) => page.getByRole("group", { name: "Presets" });
const radio = (page: Page, name: string) =>
  page.getByRole("radio", { name, exact: true });

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  contextOptions: { reducedMotion: "reduce" },
});

test.describe("token sheet", () => {
  test("starts closed, and wide screens never show the button", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(tokensButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(presets(page)).toBeHidden();
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(tokensButton(page)).toBeHidden();
    await expect(presets(page)).toBeVisible();
  });

  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    // A phone on its side, and a laptop at 200% zoom.
    [667, 375],
    [640, 400],
  ] as const) {
    test(`shows the component react above it at ${width}x${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      for (const name of components) {
        await page.goto("/", { waitUntil: "networkidle" });
        await radio(page, name).check();
        await tokensButton(page).tap();
        await presets(page).getByRole("button", { name: "Civic" }).tap();

        const sheetTop = (await tokensButton(page).boundingBox())?.y ?? 0;
        expect(sheetTop).toBeGreaterThanOrEqual(height / 2 - 1);
        const control = page
          .getByRole("region", { name: "Try it" })
          .locator("button, input:not([type=file]), input[type=file] + div")
          .first();
        const box = await control.boundingBox();
        if (!box) throw new Error("The live component is not on the page.");
        expect(box.y, name).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, name).toBeLessThanOrEqual(sheetTop);
        await expect(control).toHaveCSS("border-top-left-radius", "0px");
      }
    });
  }

  test("does not pull back someone who has scrolled to the states", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator('[data-state="open"]').scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => scrollY);
    expect(before).toBeGreaterThan(300);
    await tokensButton(page).tap();
    await expect(presets(page)).toBeVisible();
    expect(await page.evaluate(() => scrollY)).toBe(before);
  });

  test("Escape closes it and gives focus back to the button", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await tokensButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(tokensButton(page)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Studio", exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(presets(page)).toBeHidden();
    await expect(tokensButton(page)).toBeFocused();
  });

  test("the page behind it scrolls all the way to its end", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    for (const isOpen of [false, true]) {
      if (isOpen) await tokensButton(page).tap();
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
      const code = await page.getByRole("tabpanel").boundingBox();
      const bar = await tokensButton(page).boundingBox();
      if (!code || !bar) throw new Error("Nothing to compare.");
      expect(code.y + code.height).toBeLessThanOrEqual(bar.y);
    }
  });

  test("the bar counts problems, and Fix it is in the sheet", async ({
    page,
  }) => {
    await page.goto("/?accent=ffcc00");
    await expect(page.getByText(/^\d+ contrast problems?$/)).toBeVisible();
    await tokensButton(page).tap();
    await page.getByRole("button", { name: "Fix it" }).tap();
    await expect(page.getByText("Contrast passes")).toBeVisible();
    await expect(page.getByText("Fixed. Every pair passes.")).toBeFocused();
  });

  test("has no axe violations, open or closed", async ({ page }) => {
    await page.goto("/?accent=ffcc00", { waitUntil: "networkidle" });
    for (const isOpen of [false, true]) {
      if (isOpen) await tokensButton(page).tap();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations, isOpen ? "open" : "closed").toEqual([]);
    }
  });
});

test("keyboard focus is never hidden behind the bar or the sheet", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  for (const isOpen of [false, true]) {
    if (isOpen) await tokensButton(page).tap();
    await page.evaluate(() => {
      scrollTo(0, 0);
      if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur();
    });
    let stops = 0;
    for (; stops < 60; stops += 1) {
      await page.keyboard.press("Tab");
      const stop = await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return null;
        const { x, y, width, height } = element.getBoundingClientRect();
        const label = element.closest("label");
        // The code is taller than the space, so any part of it counts.
        const hits = [0.02, 0.25, 0.5, 0.75, 0.98].map((part) =>
          document.elementFromPoint(x + width / 2, y + height * part),
        );
        return {
          name: `${element.tagName} ${element.id || element.textContent}`,
          visible: hits.some(
            (hit) =>
              hit !== null &&
              (element.contains(hit) || label?.contains(hit) === true),
          ),
        };
      });
      if (!stop) break;
      expect(stop.visible, stop.name.slice(0, 60)).toBe(true);
    }
    // Header link, picker, sheet button, demo, theme, details, tabs, code.
    expect(stops).toBeGreaterThan(isOpen ? 18 : 9);
    expect(stops).toBeLessThan(60);
  }
});

test("touch targets are 44px, and nothing is under 24px", async ({ page }) => {
  await page.goto("/?accent=ffcc00", { waitUntil: "networkidle" });
  await tokensButton(page).tap();
  for (const name of components) {
    await radio(page, name).check();
    const small = await page.evaluate(() => {
      const secondary = "a, summary";
      const targets = document.querySelectorAll(
        "a, button, input, select, summary",
      );
      return [...targets]
        .filter((target) => !target.closest("[inert]"))
        .map((target) => {
          const { width, height } = target.getBoundingClientRect();
          const least = target.matches(secondary) ? 24 : 44;
          const label =
            target.getAttribute("aria-label") ??
            target.closest("label")?.textContent ??
            target.textContent;
          return {
            text: `${label} ${Math.round(width)}x${Math.round(height)}`,
            isSmall: width > 0 && (height < least || width < 24),
          };
        })
        .filter(({ isSmall }) => isSmall)
        .map(({ text }) => text);
    });
    expect(small, name).toEqual([]);
  }
});

test("everything fits at 320px, whatever the tokens are", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const query of ["", "&density=roomy&radius=24&border=3&font=nunito"]) {
    for (const id of ["button", "text-field", "combobox", "file-upload"]) {
      await page.goto(`/?component=${id}&theme=both${query}`, {
        waitUntil: "networkidle",
      });
      await expect(page.locator("input[value=" + id + "]")).toBeInViewport();
      await tokensButton(page).tap();
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll("body *")]
          .filter((element) => {
            const { left, right } = element.getBoundingClientRect();
            return (
              (right > innerWidth + 0.5 || left < -0.5) &&
              // These scroll sideways on purpose.
              !element.closest("fieldset, pre, [role=radiogroup]")
            );
          })
          .map((element) => `${element.tagName} ${element.className}`),
      );
      expect(wide, `${id} ${query}`).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
    }
  }
});
